import { describe, expect, it, vi } from "vitest"
import { anthropicDeltaText, openAiDeltaText, takeSseData, transformSseStream } from "./sse"

const encoder = new TextEncoder()

function streamOf(chunks: readonly string[], failAfter = false): ReadableStream<Uint8Array> {
  let i = 0
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (i < chunks.length) {
        controller.enqueue(encoder.encode(chunks[i++]))
      } else if (failAfter) {
        controller.error(new DOMException("The operation was aborted due to timeout", "TimeoutError"))
      } else {
        controller.close()
      }
    },
  })
}

async function readAll(stream: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(stream).text()
}

function contents(output: string): string[] {
  return takeSseData(output).data
}

const delta = (text: string) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`

describe("transformSseStream", () => {
  it("does not stall when a network chunk holds only part of a line", async () => {
    const event = delta(" world")
    const output = await readAll(
      transformSseStream(
        streamOf([delta("Hello"), event.slice(0, 12), event.slice(12), "data: [DONE]\n\n"]),
        openAiDeltaText
      )
    )
    expect(contents(output)).toEqual(['{"content":"Hello"}', '{"content":" world"}', "[DONE]"])
  })

  it("skips events without text (role, usage) and keeps reading", async () => {
    const role = `data: ${JSON.stringify({ choices: [{ delta: { role: "assistant" } }] })}\n\n`
    const usage = `data: ${JSON.stringify({ choices: [], usage: { total_tokens: 9 } })}\n\n`
    const output = await readAll(
      transformSseStream(streamOf([role, delta("Hi"), usage, "data: [DONE]\n\n"]), openAiDeltaText)
    )
    expect(contents(output)).toEqual(['{"content":"Hi"}', "[DONE]"])
  })

  it("ends cleanly with what was sent when the upstream fails mid-answer", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const output = await readAll(transformSseStream(streamOf([delta("Partial")], true), openAiDeltaText))
    expect(contents(output)).toEqual(['{"content":"Partial"}', "[DONE]"])
    spy.mockRestore()
  })

  it("reads Anthropic text deltas", async () => {
    const event = `data: ${JSON.stringify({ type: "content_block_delta", delta: { text: "Bonjour" } })}\n\n`
    const stop = `data: ${JSON.stringify({ type: "message_stop" })}\n\n`
    const output = await readAll(transformSseStream(streamOf([event, stop]), anthropicDeltaText))
    expect(contents(output)).toEqual(['{"content":"Bonjour"}', "[DONE]"])
  })
})

describe("takeSseData", () => {
  it("returns complete data lines and keeps the unfinished tail", () => {
    expect(takeSseData('data: {"a":1}\n\ndata: {"b"')).toEqual({
      data: ['{"a":1}'],
      rest: 'data: {"b"',
    })
  })
})
