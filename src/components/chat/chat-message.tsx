"use client"

interface ChatMessageProps {
  readonly role: "user" | "assistant"
  readonly content: string
  readonly isStreaming?: boolean
}

export function ChatMessage({ role, content, isStreaming }: ChatMessageProps) {
  const isUser = role === "user"

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-[var(--accent)] text-white rounded-br-md"
            : "bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--foreground)] rounded-bl-md"
        }`}
      >
        {!isUser && (
          <div className="text-xs text-[var(--accent)] font-semibold mb-1">
            CinéBot
          </div>
        )}
        <div className="text-sm leading-relaxed whitespace-pre-wrap">
          {content}
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-[var(--accent)] animate-pulse rounded-sm" />
          )}
        </div>
      </div>
    </div>
  )
}
