"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { ChatMessage } from "./chat-message"
import { ChatInput } from "./chat-input"
import { ChatSuggestions } from "./chat-suggestions"
import { takeSseData } from "@/lib/ai/sse"

interface Message {
  readonly id: string
  readonly role: "user" | "assistant"
  readonly content: string
}

export function ChatWindow() {
  const [messages, setMessages] = useState<readonly Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingContent, scrollToBottom])

  const sendMessage = useCallback(
    async (text: string) => {
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
      }

      const updatedMessages = [...messages, userMessage]
      setMessages(updatedMessages)
      setIsLoading(true)
      setStreamingContent("")

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            history: updatedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        })

        if (!response.ok) {
          const err = await response.json().catch(() => ({}))
          throw new Error(
            (err as Record<string, string>).error ?? "Le serveur ne répond pas."
          )
        }

        if (!response.body) {
          throw new Error("La réponse n'est pas arrivée.")
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let accumulated = ""
        // A line can be split across two network chunks: keep the unfinished tail.
        let pending = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const { data: payloads, rest } = takeSseData(
            pending + decoder.decode(value, { stream: true })
          )
          pending = rest
          for (const data of payloads) {
            if (data === "[DONE]") continue
            try {
              const parsed = JSON.parse(data)
              if (parsed.content) {
                accumulated += parsed.content
                setStreamingContent(accumulated)
              }
            } catch {
              // Non-JSON data line — treat as raw text
              accumulated += data
              setStreamingContent(accumulated)
            }
          }
        }

        // Finalize assistant message
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: accumulated,
        }
        setMessages((prev) => [...prev, assistantMessage])
        setStreamingContent("")
      } catch (err) {
        const errorMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "La réponse n'est pas arrivée. Réessayez.",
        }
        setMessages((prev) => [...prev, errorMessage])
        setStreamingContent("")
      } finally {
        setIsLoading(false)
      }
    },
    [messages]
  )

  const empty = messages.length === 0 && !isLoading

  return (
    <div className="fills-screen mx-auto flex h-full w-full max-w-3xl flex-col px-4 pt-6 sm:px-6">
      <div className="pb-4">
        <h1 className="poster-type text-4xl sm:text-5xl">CinéBot</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Il connaît les 341 films du catalogue et ceux que vous avez vus. Ses réponses sont écrites par un modèle
          (Gemini) et peuvent contenir des erreurs.
        </p>
      </div>

      <div ref={scrollRef} className="sheet min-h-0 flex-1 overflow-y-auto px-5 py-7 sm:px-12 sm:py-10" aria-live="polite">
        {empty && <ChatSuggestions onSelect={sendMessage} />}
        {messages.map((m) => (
          <ChatMessage key={m.id} role={m.role} content={m.content} />
        ))}
        {isLoading && <ChatMessage role="assistant" content={streamingContent} isStreaming />}
      </div>

      <ChatInput onSend={sendMessage} disabled={isLoading} />
    </div>
  )
}
