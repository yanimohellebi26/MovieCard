import { type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { buildChatContext, buildSystemPrompt } from "@/lib/rag/chat"
import { getVertexConfig, streamVertexChat } from "@/lib/ai/vertex"
import { clientIp, createRateLimiter } from "@/lib/rate-limit"

export const runtime = "nodejs"

// The public demo shares one visitor account: cap LLM calls per client IP.
const chatLimiter = createRateLimiter(15, 10 * 60 * 1000)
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
    return new Response(JSON.stringify({ error: "Not authenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    })
  }

  const body = (await request.json()) as ChatRequestBody
  const { message, history } = body

  if (!message || typeof message !== "string") {
    return new Response(
      JSON.stringify({ error: "Message required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }

  // Build RAG context
  const context = await buildChatContext(supabase, user.id, message)
  const systemPrompt = buildSystemPrompt(context)

  if (message.length > 2000) {
    return new Response(
      JSON.stringify({ error: "Message too long" }),
      { status: 413, headers: { "Content-Type": "application/json" } }
    )
  }

  const limit = chatLimiter.check(clientIp(request.headers))
  if (!limit.allowed) {
    return new Response(
      JSON.stringify({
        error: `Too many messages. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} min.`,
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

  // Gemini through Vertex AI first, then Anthropic, OpenAI, or the built-in response
  const vertex = getVertexConfig()
  if (vertex) {
    return streamFromVertex(vertex, systemPrompt, message, history ?? [])
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY

  if (anthropicKey) {
    return streamFromAnthropic(anthropicKey, systemPrompt, message, history)
  }

  if (openaiKey) {
    return streamFromOpenAI(openaiKey, systemPrompt, message, history)
  }

  // Fallback: generate a context-aware response without an LLM
  return streamFallbackResponse(context, message)
}

/**
 * Stream response from Gemini on Vertex AI (OpenAI-compatible SSE)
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
    return new Response(
      JSON.stringify({ error: "The assistant took too long to answer" }),
      { status: 504, headers: { "Content-Type": "application/json" } }
    )
  }

  if (!response.ok || !response.body) {
    console.error("Vertex AI error:", response.status, await response.text())
    return new Response(
      JSON.stringify({ error: "Gemini API error" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    )
  }

  return new Response(transformOpenAIStream(response.body), {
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
      JSON.stringify({ error: "Anthropic API error" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    )
  }

  return new Response(transformAnthropicStream(response.body), {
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
      JSON.stringify({ error: "OpenAI API error" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    )
  }

  return new Response(transformOpenAIStream(response.body), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

/**
 * Transform Anthropic SSE stream to our unified format
 */
function transformAnthropicStream(body: ReadableStream<Uint8Array>): ReadableStream {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()

  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        controller.enqueue(encoder.encode("data: [DONE]\n\n"))
        controller.close()
        return
      }

      const text = decoder.decode(value, { stream: true })
      const lines = text.split("\n")

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.type === "content_block_delta" && data.delta?.text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: data.delta.text })}\n\n`)
              )
            }
          } catch {
            // Skip non-JSON lines
          }
        }
      }
    },
  })
}

/**
 * Transform OpenAI SSE stream to our unified format
 */
function transformOpenAIStream(body: ReadableStream<Uint8Array>): ReadableStream {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  // An SSE line can be split across two network chunks: keep the unfinished tail.
  let pending = ""

  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        controller.enqueue(encoder.encode("data: [DONE]\n\n"))
        controller.close()
        return
      }

      pending += decoder.decode(value, { stream: true })
      const lines = pending.split("\n")
      pending = lines.pop() ?? ""

      for (const raw of lines) {
        const line = raw.trimEnd()
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          try {
            const data = JSON.parse(line.slice(6))
            const content = data.choices?.[0]?.delta?.content
            if (content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              )
            }
          } catch {
            // Skip non-JSON lines
          }
        }
      }
    },
  })
}

/**
 * Fallback: generate a contextual response without an LLM.
 * Streams a pre-built response based on the user's message and movie context.
 */
function streamFallbackResponse(
  context: Awaited<ReturnType<typeof buildChatContext>>,
  message: string
): Response {
  const lowerMsg = message.toLowerCase()
  let responseText: string

  if (lowerMsg.includes("recommend") || lowerMsg.includes("suggest") || lowerMsg.includes("propose")) {
    const unwatched = context.relevantMovies.filter(
      (m) => !context.watchedMovieTitles.some((t) => t.includes(m.title))
    )
    if (unwatched.length > 0) {
      const pick = unwatched[Math.floor(Math.random() * unwatched.length)]
      responseText = `I'd recommend "${pick.title}" (${pick.year}) by ${pick.director}. It's a ${pick.genre.join(", ")} film from ${pick.country.join("/")}.\n\n${pick.synopsis ? pick.synopsis.slice(0, 300) + "..." : "A must-watch!"}\n\n${pick.cultural_note ? `Why this film matters: ${pick.cultural_note.slice(0, 200)}...` : ""}`
    } else {
      responseText = "I couldn't find a matching film in the database. Try giving me more details about what you're looking for!"
    }
  } else if (lowerMsg.includes("how many") || lowerMsg.includes("stats") || lowerMsg.includes("progress")) {
    responseText = `You've watched ${context.totalWatched} film${context.totalWatched > 1 ? "s" : ""} so far. ${context.favoriteMovies.length > 0 ? `Your favorites include ${context.favoriteMovies.slice(0, 3).join(", ")}.` : ""}\n\nKeep it up! Every film watched brings you closer to a legendary collection.`
  } else if (lowerMsg.includes("tell me") || lowerMsg.includes("what is") || lowerMsg.includes("about")) {
    const match = context.relevantMovies[0]
    if (match) {
      responseText = `"${match.title}" (${match.year}) is a film by ${match.director}, from ${match.country.join("/")}.\n\nGenre: ${match.genre.join(", ")}\n${match.synopsis ? `\nSynopsis: ${match.synopsis}` : ""}\n${match.cultural_note ? `\nWhy this film matters: ${match.cultural_note}` : ""}`
    } else {
      responseText = "I couldn't find a matching film. Can you specify the title?"
    }
  } else {
    responseText = `Great question! With ${context.totalWatched} films watched, you already have a solid collection. ${context.relevantMovies.length > 0 ? `I know films like "${context.relevantMovies[0].title}" that might interest you.` : ""}\n\nFeel free to ask me for recommendations, info about a film, or to discuss your favorites!`
  }

  // Stream the response word by word
  const encoder = new TextEncoder()
  const words = responseText.split(" ")

  const stream = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < words.length; i++) {
        const word = (i > 0 ? " " : "") + words[i]
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ content: word })}\n\n`)
        )
        // Small delay for streaming effect
        await new Promise((r) => setTimeout(r, 30))
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"))
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
