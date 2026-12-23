import type { Achievement } from "@/types"
import { BADGES, type BadgeDefinition } from "@/lib/achievements/definitions"

interface BadgeGalleryProps {
  readonly achievements: readonly Achievement[]
}

const CATEGORY_LABELS: Record<BadgeDefinition["category"], string> = {
  milestone: "Jalons",
  exploration: "Exploration",
  movement: "Mouvements",
  director: "Réalisateurs",
  era: "Époques",
  engagement: "Engagement",
  collection: "Collection",
  challenge: "Défis",
}

const CATEGORY_ORDER: readonly BadgeDefinition["category"][] = [
  "milestone", "exploration", "movement", "director", "era", "engagement", "collection", "challenge",
]

export function BadgeGallery({ achievements }: BadgeGalleryProps) {
  const unlockedKeys = new Set(achievements.map((a) => a.badge_key))

  // Group badges by category
  const grouped = new Map<BadgeDefinition["category"], BadgeDefinition[]>()
  for (const badge of BADGES) {
    const list = grouped.get(badge.category) ?? []
    list.push(badge)
    grouped.set(badge.category, list)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Mes badges
        </h2>
        <span className="text-sm text-[var(--muted)]">
          {achievements.length}/{BADGES.length}
        </span>
      </div>

      <div className="space-y-6">
        {CATEGORY_ORDER.map((category) => {
          const badges = grouped.get(category)
          if (!badges || badges.length === 0) return null

          const unlockedInCategory = badges.filter((b) => unlockedKeys.has(b.key)).length

          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">
                  {CATEGORY_LABELS[category]}
                </h3>
                <span className="text-xs text-[var(--muted)]">
                  {unlockedInCategory}/{badges.length}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {badges.map((badge) => {
                  const unlocked = unlockedKeys.has(badge.key)
                  return (
                    <div
                      key={badge.key}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors ${
                        unlocked
                          ? "bg-[var(--card-bg)] border-[var(--accent)]/30"
                          : "bg-[var(--card-bg)]/50 border-[var(--card-border)] opacity-40"
                      }`}
                      title={`${badge.name}: ${badge.description}`}
                    >
                      <badge.icon className="w-6 h-6 text-[var(--accent)]" />
                      <span className="text-[10px] text-center text-[var(--muted)] leading-tight">
                        {badge.name}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
