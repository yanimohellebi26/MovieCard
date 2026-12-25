import { type NextRequest } from "next/server"
import { anthropicDeltaText, openAiDeltaText, transformSseStream } from "@/lib/ai/sse"
import { embedQuery, getVertexConfig, streamVertexChat } from "@/lib/ai/vertex"
import { readObject, refuse } from "@/lib/api/input"
import type { Lang } from "@/lib/i18n"
import { requestLanguage } from "@/lib/i18n/server"
import { consumeQuota } from "@/lib/quota"
import { buildChatContext, buildSystemPrompt, type ChatContext } from "@/lib/rag/chat"
import { fallbackAnswer, type SilenceReason } from "@/lib/rag/fallback"
import { MAX_MESSAGE } from "@/lib/rag/limits"
import { parseChatRequest, type ChatTurn } from "@/lib/rag/request"
import { clientIp } from "@/lib/rate-limit"
import { getAccount } from "@/lib/supabase/account"
import { getUserMovies } from "@/lib/supabase/queries/user-movies"

export const runtime = "nodejs"

const DAY = 24 * 60 * 60
// Every message is a paid call: a burst limit and a daily limit per address, then a daily
// ceiling for the whole site. Beyond the ceiling, answers come from the search alone.
const PER_VISITOR = { name: "chat", limit: 15, windowSeconds: 10 * 60 }
const PER_VISITOR_DAILY = { name: "chat-day", limit: 60, windowSeconds: DAY }
const SITE_DAILY = { name: "chat-site", limit: 400, windowSeconds: DAY }
const CHAT_MAX_TOKENS = 600

/** Open to everyone: without an account, the browser sends the films already seen. */
export async function POST(request: NextRequest) {
  const { lang, t } = requestLanguage(request)

  const parsed = parseChatRequest(await readObject(request))
  if (parsed === "empty") return refuse(400, t("Le message est vide.", "The message is empty."))
  if (parsed === "too-long") {
    return refuse(400, t(`Le message dépasse ${MAX_MESSAGE} caractères.`, `The message is longer than ${MAX_MESSAGE} characters.`))
  }
  if (parsed === "invalid") return refuse(400, t("Ce message n'est pas valide.", "This message is not valid."))
  const { message, history } = parsed

  const ip = clientIp(request.headers)
  const burst = await consumeQuota(PER_VISITOR, ip)
  if (!burst.allowed) {
    const minutes = Math.ceil(burst.retryAfterSeconds / 60)
    return refuse(
      429,
      t(`Trop de messages à la suite. Réessayez dans ${minutes} min.`, `Too many messages in a row. Try again in ${minutes} min.`),
      { "Retry-After": String(burst.retryAfterSeconds) }
    )
  }
  const daily = await consumeQuota(PER_VISITOR_DAILY, ip)
  if (!daily.allowed) {
    return refuse(
      429,
      t(
        `Vous avez posé vos ${PER_VISITOR_DAILY.limit} questions du jour. CinéBot vous répondra de nouveau demain.`,
        `You have asked your ${PER_VISITOR_DAILY.limit} questions for today. CinéBot will answer again tomorrow.`
      ),
      { "Retry-After": String(daily.retryAfterSeconds) }
    )
  }

  const { supabase, account } = await getAccount()
  const watched = account
    ? (await getUserMovies(supabase, account.id, "watched"))
        .toSorted((a, b) => Date.parse(b.watched_at ?? b.created_at) - Date.parse(a.watched_at ?? a.created_at))
        .map((um) => ({ id: um.movie_id, rating: um.rating }))
    : parsed.watched

  // Search after the limits: embedding the question is a paid call too.
  const withinCeiling = (await consumeQuota(SITE_DAILY)).allowed
  const vertex = withinCeiling ? getVertexConfig() : null
  const context = await buildChatContext(
    supabase,
    watched,
    message,
    vertex ? (text, dimensions) => embedQuery(vertex, text, dimensions) : undefined
  )
  if (!withinCeiling) return fallbackResponse(context, message, lang, "daily-limit")
  const systemPrompt = buildSystemPrompt(context, lang)

  // Gemini through Vertex AI first, then Anthropic, OpenAI, or the search alone
  if (vertex) {
    return (await streamFromVertex(vertex, systemPrompt, message, history)) ?? fallbackResponse(context, message, lang)
  }
  const { ANTHROPIC_API_KEY, OPENAI_API_KEY } = process.env
  if (ANTHROPIC_API_KEY) {
    return (await streamFromAnthropic(ANTHROPIC_API_KEY, systemPrompt, message, history)) ?? fallbackResponse(context, message, lang)
  }
  if (OPENAI_API_KEY) {
    return (await streamFromOpenAI(OPENAI_API_KEY, systemPrompt, message, history)) ?? fallbackResponse(context, message, lang)
  }
  return fallbackResponse(context, message, lang)
}

/**
 * Stream response from Gemini on Vertex AI (OpenAI-compatible SSE), or null if it does not answer
 */
async function streamFromVertex(
  config: NonNullable<ReturnType<typeof getVertexConfig>>,
  systemPrompt: string,
  message: string,
  history: readonly ChatTurn[]
) {
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history,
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
  history: readonly ChatTurn[]
) {
  const messages = [
    ...history,
    { role: "user" as const, content: message },
  ]

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: AbortSignal.timeout(30_000),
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
  }).catch(() => null)

  if (!response?.ok || !response.body) return null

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
  history: readonly ChatTurn[]
) {
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history,
    { role: "user" as const, content: message },
  ]

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(30_000),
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
  }).catch(() => null)

  if (!response?.ok || !response.body) return null

  return new Response(transformSseStream(response.body, openAiDeltaText), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

/** Streams an answer that needs no model (see fallbackAnswer). */
function fallbackResponse(context: ChatContext, message: string, lang: Lang, reason: SilenceReason = "no-answer"): Response {
  const encoder = new TextEncoder()
  const body = `data: ${JSON.stringify({ content: fallbackAnswer(context, message, lang, reason) })}\n\ndata: [DONE]\n\n`
  return new Response(encoder.encode(body), {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  })
}
