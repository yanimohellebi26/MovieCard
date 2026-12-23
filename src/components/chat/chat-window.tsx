"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Clapperboard } from "lucide-react"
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

        // eslint-disable-next-line no-constant-condition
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

  const handleSuggestion = useCallback(
    (suggestion: string) => {
      sendMessage(suggestion)
    },
    [sendMessage]
  )

  const showSuggestions = messages.length === 0 && !isLoading

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--card-border)]">
        <h1 className="text-lg font-bold text-[var(--foreground)]">
          CinéBot
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Il connaît les 341 films du catalogue et ceux que vous avez vus. Ses réponses sont écrites par un modèle (Gemini) et peuvent contenir des erreurs.
        </p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && !isLoading && (
          <div className="text-center py-8">
            <Clapperboard className="w-10 h-10 text-[var(--muted)] mx-auto mb-3" />
            <p className="text-[var(--muted)] text-sm">
              Demandez-lui un film pour ce soir, une comparaison
              ou des précisions sur un film du catalogue.
            </p>
          </div>
        )}

        {messages.map((m) => (
          <ChatMessage key={m.id} role={m.role} content={m.content} />
        ))}

        {streamingContent && (
          <ChatMessage
            role="assistant"
            content={streamingContent}
            isStreaming
          />
        )}
      </div>

      {/* Suggestions */}
      {showSuggestions && (
        <div className="px-4 pb-2">
          <ChatSuggestions onSelect={handleSuggestion} disabled={isLoading} />
        </div>
      )}

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={isLoading} />
    </div>
  )
}
