import { BADGES, type BadgeDefinition } from "@/lib/achievements/definitions"
import type { Achievement } from "@/types"

const CATEGORIES: readonly { readonly key: BadgeDefinition["category"]; readonly label: string }[] = [
  { key: "milestone", label: "Films vus" },
  { key: "exploration", label: "Exploration" },
  { key: "movement", label: "Mouvements" },
  { key: "director", label: "Réalisateurs" },
  { key: "era", label: "Époques" },
  { key: "engagement", label: "Régularité" },
  { key: "collection", label: "Collection" },
  { key: "challenge", label: "Défis" },
]

/** Badges won, in full; the others are folded away. */
export function BadgeGallery({ achievements }: { readonly achievements: readonly Achievement[] }) {
  const won = new Set(achievements.map((a) => a.badge_key))
  const wonBadges = BADGES.filter((b) => won.has(b.key))

  return (
    <section>
      <h2 className="poster-type text-3xl">
        Badges <span className="text-muted">{wonBadges.length} / {BADGES.length}</span>
      </h2>
      {wonBadges.length > 0 ? (
        <dl className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {wonBadges.map((b) => (
            <div key={b.key} className="border-t border-rule py-3">
              <dt className="font-semibold">{b.name}</dt>
              <dd className="text-sm text-muted">{b.description}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-muted">Le premier arrive avec votre premier avis.</p>
      )}

      <details className="mt-4 border-t border-rule">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Ceux qu&apos;il reste à gagner</summary>
        <div className="gap-x-10 pb-2 pt-3 sm:columns-2 lg:columns-3">
          {CATEGORIES.map(({ key, label }) => {
            const left = BADGES.filter((b) => b.category === key && !won.has(b.key))
            if (left.length === 0) return null
            return (
              <div key={key} className="mb-6 break-inside-avoid">
                <h3 className="mb-1.5 font-semibold">{label}</h3>
                <ul className="space-y-1 text-sm text-muted">
                  {left.map((b) => <li key={b.key}>{b.name} : {b.description.charAt(0).toLowerCase() + b.description.slice(1)}</li>)}
                </ul>
              </div>
            )
          })}
        </div>
      </details>
    </section>
  )
}
