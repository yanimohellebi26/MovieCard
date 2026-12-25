"use client"

import { useEffect, useRef, useState } from "react"
import { takeSseData } from "@/lib/ai/sse"
import { useLanguage } from "@/lib/i18n/client"
import { watchedEntries } from "@/lib/journal/journal"
import { readJournal, useJournal } from "@/lib/journal/store"
import { ChatInput } from "./chat-input"
import { ChatMessage } from "./chat-message"
import { ChatSuggestions } from "./chat-suggestions"
import { keepConversation, readConversation, type Message } from "./conversation"

interface ChatWindowProps {
  /** A question brought by a link, ready to send. */
  readonly question: string
}

/** The conversation is kept in the browser: it is only known there, after the first render. */
export function ChatWindow(props: ChatWindowProps) {
  const inBrowser = useJournal() !== null
  return <Conversation key={String(inBrowser)} {...props} initial={inBrowser ? readConversation() : []} ready={inBrowser} />
}

interface ConversationProps extends ChatWindowProps {
  readonly initial: readonly Message[]
  readonly ready: boolean
}

function Conversation({ question, initial, ready }: ConversationProps) {
  const { t } = useLanguage()
  const [messages, setMessages] = useState(initial)
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, streamingContent])

  function show(next: readonly Message[]) {
    setMessages(next)
    keepConversation(next)
  }

  async function sendMessage(text: string) {
    const asked: readonly Message[] = [...messages, { id: crypto.randomUUID(), role: "user", content: text }]
    show(asked)
    setIsLoading(true)
    setStreamingContent("")

    let answer = ""
    let isError = false
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.filter((m) => !m.isError).slice(-10).map(({ role, content }) => ({ role, content })),
          // Most recent first. The server reads an account's films itself.
          watched: watchedEntries(readJournal()).map((e) => ({ id: e.filmId, rating: e.rating })),
        }),
      })

      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => ({}))) as { error?: string }
        answer = body.error ?? t("Le serveur ne répond pas. Réessayez.", "The server is not responding. Try again.")
        isError = true
      } else {
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        // A line can be split across two network chunks: keep the unfinished tail.
        let pending = ""
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const { data: payloads, rest } = takeSseData(pending + decoder.decode(value, { stream: true }))
          pending = rest
          for (const data of payloads) {
            if (data === "[DONE]") continue
            const { content } = JSON.parse(data) as { content?: string }
            if (content) {
              answer += content
              setStreamingContent(answer)
            }
          }
        }
      }
    } catch {
      isError = answer === ""
    }

    if (answer === "") {
      answer = t("La réponse n'est pas arrivée. Réessayez.", "The answer did not arrive. Try again.")
      isError = true
    }
    show([...asked, { id: crypto.randomUUID(), role: "assistant", content: answer, isError }])
    setStreamingContent("")
    setIsLoading(false)
  }

  return (
    <div className="fills-screen mx-auto flex h-full w-full max-w-3xl flex-col px-4 pt-6 sm:px-6">
      <div className="pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="poster-type text-4xl sm:text-5xl">CinéBot</h1>
          {messages.length > 0 && !isLoading && (
            <button type="button" onClick={() => show([])} className="text-link lone-link cursor-pointer text-sm">
              {t("Nouvelle conversation", "New conversation")}
            </button>
          )}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t(
            "Il connaît les 341 films du catalogue et ceux que vous avez vus. Ses réponses sont écrites par un modèle (Gemini) et peuvent contenir des erreurs.",
            "It knows the 341 films of the catalog and the ones you have watched. Its answers are written by a model (Gemini) and can contain mistakes."
          )}
        </p>
      </div>

      <div ref={scrollRef} className="sheet min-h-0 flex-1 overflow-y-auto px-5 py-7 sm:px-12 sm:py-10" aria-live="polite">
        {messages.length === 0 && !isLoading && <ChatSuggestions onSelect={sendMessage} />}
        {messages.map((m) => (
          <ChatMessage key={m.id} role={m.role} content={m.content} />
        ))}
        {isLoading && <ChatMessage role="assistant" content={streamingContent} isStreaming />}
      </div>

      <ChatInput onSend={sendMessage} disabled={isLoading || !ready} initial={question} />
    </div>
  )
}
