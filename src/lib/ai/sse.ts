/**
 * Server-Sent Events helpers for the CineBot chat.
 *
 * The chat route re-emits each provider's stream in one format:
 * `data: {"content": "..."}` per text delta, then `data: [DONE]`.
 */

type DeltaExtractor = (event: unknown) => string | null | undefined

/** OpenAI-style delta (OpenAI, and Gemini on Vertex AI's OpenAI-compatible endpoint). */
export const openAiDeltaText: DeltaExtractor = (event) =>
  (event as { choices?: { delta?: { content?: string } }[] } | null)?.choices?.[0]?.delta
    ?.content

/** Anthropic Messages API delta. */
export const anthropicDeltaText: DeltaExtractor = (event) => {
  const e = event as { type?: string; delta?: { text?: string } } | null
  return e?.type === "content_block_delta" ? e.delta?.text : null
}

/**
 * Splits buffered SSE text into the payloads of its complete `data:` lines.
 * `rest` is the unfinished last line, to prepend to the next network chunk.
 */
export function takeSseData(buffer: string): { data: string[]; rest: string } {
  const lines = buffer.split("\n")
  const rest = lines.pop() ?? ""
  const data = lines
    .map((line) => line.trimEnd())
    .filter((line) => line.startsWith("data: "))
    .map((line) => line.slice(6))
  return { data, rest }
}

/**
 * Re-emits a provider's SSE stream in the app's format.
 *
 * pull() keeps reading until it has enqueued something: a ReadableStream whose
 * pull() resolves without enqueuing is not pulled again, which left the chat
 * hanging whenever a network chunk held only part of a line. If the upstream
 * fails or times out, the answer ends cleanly with what was already sent.
 */
export function transformSseStream(
  body: ReadableStream<Uint8Array>,
  extractText: DeltaExtractor
): ReadableStream<Uint8Array> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let pending = ""

  function emit(payloads: readonly string[], controller: ReadableStreamDefaultController<Uint8Array>) {
    let emitted = false
    for (const payload of payloads) {
      if (payload === "[DONE]") continue
      try {
        const content = extractText(JSON.parse(payload))
        if (content) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`))
          emitted = true
        }
      } catch {
        // Skip non-JSON lines
      }
    }
    return emitted
  }

  function finish(controller: ReadableStreamDefaultController<Uint8Array>) {
    controller.enqueue(encoder.encode("data: [DONE]\n\n"))
    controller.close()
  }

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        let result: ReadableStreamReadResult<Uint8Array>
        try {
          result = await reader.read()
        } catch (error) {
          console.error("LLM stream interrupted:", error)
          finish(controller)
          return
        }

        if (result.done) {
          emit(takeSseData(pending + decoder.decode() + "\n").data, controller)
          pending = ""
          finish(controller)
          return
        }

        const { data, rest } = takeSseData(pending + decoder.decode(result.value, { stream: true }))
        pending = rest
        if (emit(data, controller)) return
      }
    },
    cancel(reason) {
      return reader.cancel(reason)
    },
  })
}
