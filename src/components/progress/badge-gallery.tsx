"use client"

import { BADGES, type BadgeDefinition } from "@/lib/achievements/definitions"
import { useLanguage } from "@/lib/i18n/client"

const CATEGORIES: readonly { readonly key: BadgeDefinition["category"]; readonly fr: string; readonly en: string }[] = [
  { key: "milestone", fr: "Films vus", en: "Films watched" },
  { key: "exploration", fr: "Exploration", en: "Exploration" },
  { key: "movement", fr: "Mouvements", en: "Movements" },
  { key: "director", fr: "Réalisateurs", en: "Directors" },
  { key: "era", fr: "Époques", en: "Eras" },
  { key: "engagement", fr: "Régularité", en: "Regularity" },
  { key: "collection", fr: "Collection", en: "Collection" },
  { key: "challenge", fr: "Défis", en: "Challenges" },
]

/** Badges won, in full; the others are folded away. */
export function BadgeGallery({ won: keys }: { readonly won: readonly string[] }) {
  const { lang, t } = useLanguage()
  const won = new Set(keys)
  const wonBadges = BADGES.filter((b) => won.has(b.key))
  const nameOf = (b: BadgeDefinition) => (lang === "fr" ? b.name : b.en[0])
  const descriptionOf = (b: BadgeDefinition) => (lang === "fr" ? b.description : b.en[1])
  // "Watch your first film" → "watch your first film", but "3 films" stays as it is.
  const inSentence = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

  return (
    <section>
      <h2 className="poster-type text-3xl">
        Badges <span className="text-muted">{wonBadges.length} / {BADGES.length}</span>
      </h2>
      {wonBadges.length > 0 ? (
        <dl className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {wonBadges.map((b) => (
            <div key={b.key} className="border-t border-rule py-3">
              <dt className="font-semibold">{nameOf(b)}</dt>
              <dd className="text-sm text-muted">{descriptionOf(b)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-muted">{t("Le premier arrive avec votre premier avis.", "The first one comes with your first review.")}</p>
      )}

      <details className="mt-4 border-t border-rule">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          {t("Ceux qu'il reste à gagner", "Still to be won")}
        </summary>
        <div className="gap-x-10 pb-2 pt-3 sm:columns-2 lg:columns-3">
          {CATEGORIES.map(({ key, fr, en }) => {
            const left = BADGES.filter((b) => b.category === key && !won.has(b.key))
            if (left.length === 0) return null
            return (
              <div key={key} className="mb-6 break-inside-avoid">
                <h3 className="mb-1.5 font-semibold">{t(fr, en)}</h3>
                <ul className="space-y-1 text-sm text-muted">
                  {left.map((b) => (
                    <li key={b.key}>{t(`${nameOf(b)} : `, `${nameOf(b)}: `)}{inSentence(descriptionOf(b))}</li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </details>
    </section>
  )
}
