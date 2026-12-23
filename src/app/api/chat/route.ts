import { type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { buildChatContext, buildSystemPrompt, type ChatContext } from "@/lib/rag/chat"
import { fallbackAnswer } from "@/lib/rag/fallback"
import { embedQuery, getVertexConfig, streamVertexChat } from "@/lib/ai/vertex"
import { anthropicDeltaText, openAiDeltaText, transformSseStream } from "@/lib/ai/sse"
import { clientIp, createRateLimiter } from "@/lib/rate-limit"

export const runtime = "nodejs"

// The public demo shares one visitor account: cap LLM calls per client IP.
const chatLimiter = createRateLimiter(15, 10 * 60 * 1000)
// Daily ceiling shared by everyone, per server instance: beyond it, answers come without a model.
const dailyLimiter = createRateLimiter(400, 24 * 60 * 60 * 1000)
const CHAT_MAX_TOKENS = 600

interface ChatRequestBody {
  readonly message: string
  readonly history: readonly { role: "user" | "assistant"; content: string }[]
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response(JSON.stringify({ error: "Connectez-vous pour parler au CinéBot." }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    })
  }

  const body = (await request.json()) as ChatRequestBody
  const { message, history } = body

  if (!message || typeof message !== "string") {
    return new Response(
      JSON.stringify({ error: "Le message est vide." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  if (message.length > 2000) {
    return new Response(
      JSON.stringify({ error: "Le message dépasse 2 000 caractères." }),
      { status: 413, headers: { "Content-Type": "application/json" } }
    )
  }

  const limit = chatLimiter.check(clientIp(request.headers))
  if (!limit.allowed) {
    return new Response(
      JSON.stringify({
        error: `Trop de messages à la suite. Réessayez dans ${Math.ceil(limit.retryAfterSeconds / 60)} min.`,
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    )
  }

  // Build RAG context, after the limits: embedding the question is a paid call too
  const withinDailyQuota = dailyLimiter.check("all").allowed
  const vertex = withinDailyQuota ? getVertexConfig() : null
  const context = await buildChatContext(
    supabase,
    user.id,
    message,
    vertex ? (text, dimensions) => embedQuery(vertex, text, dimensions) : undefined
  )
  if (!withinDailyQuota) return fallbackResponse(context, message)
  const systemPrompt = buildSystemPrompt(context)

  // Gemini through Vertex AI first, then Anthropic, OpenAI, or the built-in response
  if (vertex) {
    return (
      (await streamFromVertex(vertex, systemPrompt, message, history ?? [])) ??
      fallbackResponse(context, message)
    )
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY

  if (anthropicKey) {
    return streamFromAnthropic(anthropicKey, systemPrompt, message, history)
  }

  if (openaiKey) {
    return streamFromOpenAI(openaiKey, systemPrompt, message, history)
  }

  return fallbackResponse(context, message)
}

/**
 * Stream response from Gemini on Vertex AI (OpenAI-compatible SSE), or null if it does not answer
 */
async function streamFromVertex(
  config: NonNullable<ReturnType<typeof getVertexConfig>>,
  systemPrompt: string,
  message: string,
  history: readonly { role: string; content: string }[]
) {
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history.slice(-10).map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
      content: String(m.content).slice(0, 4000),
    })),
    { role: "user" as const, content: message },
  ]

  let response: Response
  try {
    response = await streamVertexChat(config, messages, CHAT_MAX_TOKENS)
  } catch (error) {
    console.error("Vertex AI call failed:", error)
    return null
  }

  if (!response.ok || !response.body) {
    console.error("Vertex AI error:", response.status, await response.text())
    return null
  }

  return new Response(transformSseStream(response.body, openAiDeltaText), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

/**
 * Stream response from Anthropic Claude API
 */
async function streamFromAnthropic(
  apiKey: string,
  systemPrompt: string,
  message: string,
  history: readonly { role: string; content: string }[]
) {
  const messages = [
    ...history.slice(-10).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user" as const, content: message },
  ]

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: systemPrompt,
      messages,
      stream: true,
    }),
  })

  if (!response.ok || !response.body) {
    return new Response(
      JSON.stringify({ error: "Le modèle ne répond pas." }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    )
  }

  return new Response(transformSseStream(response.body, anthropicDeltaText), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

/**
 * Stream response from OpenAI API
 */
async function streamFromOpenAI(
  apiKey: string,
  systemPrompt: string,
  message: string,
  history: readonly { role: string; content: string }[]
) {
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history.slice(-10).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user" as const, content: message },
  ]

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages,
      stream: true,
    }),
  })

  if (!response.ok || !response.body) {
    return new Response(
      JSON.stringify({ error: "Le modèle ne répond pas." }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    )
  }

  return new Response(transformSseStream(response.body, openAiDeltaText), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

/** Streams an answer that needs no model (see fallbackAnswer). */
function fallbackResponse(context: ChatContext, message: string): Response {
  const encoder = new TextEncoder()
  const body = `data: ${JSON.stringify({ content: fallbackAnswer(context, message) })}\n\ndata: [DONE]\n\n`
  return new Response(encoder.encode(body), {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  })
}
