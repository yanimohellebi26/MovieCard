const SUGGESTIONS = [
  "Recommande-moi un film pour ce soir",
  "Compare deux films que j'ai vus récemment",
  "Un thriller coréen que je n'ai pas vu",
  "Par quel film de Kurosawa commencer ?",
  "Pourquoi 8½ compte-t-il autant ?",
] as const

/** The blank page of the script: a few first lines to pick from. */
export function ChatSuggestions({ onSelect }: { readonly onSelect: (suggestion: string) => void }) {
  return (
    <div className="mx-auto max-w-[34rem]">
      <p className="leading-relaxed">Écrivez votre première réplique, ou reprenez l&apos;une de celles-ci.</p>
      <ul className="mt-5">
        {SUGGESTIONS.map((s) => (
          <li key={s} className="border-t border-rule last:border-b">
            <button type="button" onClick={() => onSelect(s)} className="w-full py-3 text-left hover:underline underline-offset-4">
              {s}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
