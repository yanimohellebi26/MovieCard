"use client"

const SUGGESTIONS = [
  "Recommande-moi un film pour ce soir",
  "Compare deux films que j'ai vus récemment",
  "Un thriller coréen que je n'ai pas vu",
  "Par quel film de Kurosawa commencer ?",
  "Pourquoi 8½ compte-t-il autant ?",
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
