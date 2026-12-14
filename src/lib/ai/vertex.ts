/**
 * Gemini through Vertex AI (express mode, API key in the x-goog-api-key header),
 * on the OpenAI-compatible endpoint. Server-side only: the key never reaches the browser.
 */

const DEFAULT_MODEL = "gemini-3.5-flash-lite"

interface VertexConfig {
  readonly apiKey: string
  readonly project: string
  readonly location: string
  readonly model: string
}

export interface ChatMessage {
  readonly role: "system" | "user" | "assistant"
  readonly content: string
}

export function getVertexConfig(): VertexConfig | null {
  const apiKey = process.env.VERTEX_API_KEY?.trim()
  const project = process.env.VERTEX_PROJECT?.trim()
  if (!apiKey || !project) return null
  return {
    apiKey,
    project,
    location: process.env.VERTEX_LOCATION?.trim() || "global",
    model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
  }
}

function endpoint(config: VertexConfig): string {
  const host =
    config.location === "global"
      ? "aiplatform.googleapis.com"
      : `${config.location}-aiplatform.googleapis.com`
  return `https://${host}/v1/projects/${config.project}/locations/${config.location}/endpoints/openapi/chat/completions`
}

function requestBody(
  config: VertexConfig,
  messages: readonly ChatMessage[],
  options: { maxTokens: number; temperature: number; stream: boolean }
) {
  return {
    model: `google/${config.model}`,
    messages,
    max_tokens: options.maxTokens,
    temperature: options.temperature,
    stream: options.stream,
    // Flash-Lite accepts "none"; Flash needs at least "minimal".
    reasoning_effort: config.model.includes("lite") ? "none" : "minimal",
  }
}

/** Calls Gemini with streaming on; the response body is OpenAI-style SSE. */
export async function streamVertexChat(
  config: VertexConfig,
  messages: readonly ChatMessage[],
  maxTokens = 1024
): Promise<Response> {
  return fetch(endpoint(config), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.apiKey,
    },
    body: JSON.stringify(
      requestBody(config, messages, { maxTokens, temperature: 0.7, stream: true })
    ),
  })
}

/** One complete answer, as text. Returns null when the call fails. */
export async function completeVertex(
  config: VertexConfig,
  messages: readonly ChatMessage[],
  options: { maxTokens?: number; temperature?: number } = {}
): Promise<string | null> {
  const response = await fetch(endpoint(config), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.apiKey,
    },
    body: JSON.stringify(
      requestBody(config, messages, {
        maxTokens: options.maxTokens ?? 2048,
        temperature: options.temperature ?? 0.7,
        stream: false,
      })
    ),
  })
  if (!response.ok) {
    console.error("Vertex AI error:", response.status, await response.text())
    return null
  }
  const data = await response.json()
  const text = data?.choices?.[0]?.message?.content
  return typeof text === "string" ? text : null
}

/** Parses a JSON answer, tolerating a ```json fence around it. */
export function parseJsonAnswer<T>(text: string): T {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
  return JSON.parse(cleaned) as T
}
