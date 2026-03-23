"use client"

const SUGGESTIONS = [
  "Tell me about a film I haven't seen yet",
  "Compare two films I've watched recently",
  "Recommend a film for tonight",
  "What classic film should I watch?",
  "Why is this film considered a masterpiece?",
] as const

interface ChatSuggestionsProps {
  readonly onSelect: (suggestion: string) => void
  readonly disabled?: boolean
}

export function ChatSuggestions({ onSelect, disabled }: ChatSuggestionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTIONS.map((s) => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          disabled={disabled}
          className="text-xs px-3 py-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--accent)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {s}
        </button>
      ))}
    </div>
  )
}
