"use client"

import { useLanguage } from "@/lib/i18n/client"

const SUGGESTIONS: readonly (readonly [fr: string, en: string])[] = [
  ["Un thriller coréen, pour ce soir", "A Korean thriller, for tonight"],
  ["Recommande-moi un film court et drôle", "Recommend a short and funny film"],
  ["Par quel film de Kurosawa commencer ?", "Which Kurosawa film should I start with?"],
  ["Compare deux films que j'ai vus récemment", "Compare two films I watched recently"],
  ["Pourquoi 8½ compte-t-il autant ?", "Why does 8½ matter so much?"],
]

/** The blank page of the script: a few first lines to pick from. */
export function ChatSuggestions({ onSelect }: { readonly onSelect: (suggestion: string) => void }) {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-[34rem]">
      <p className="leading-relaxed">
        {t("Écrivez votre première réplique, ou reprenez l'une de celles-ci.", "Write your first line, or pick one of these.")}
      </p>
      <ul className="mt-5">
        {SUGGESTIONS.map(([fr, en]) => (
          <li key={fr} className="border-t border-rule last:border-b">
            <button type="button" onClick={() => onSelect(t(fr, en))} className="w-full py-3 text-left hover:underline underline-offset-4">
              {t(fr, en)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
