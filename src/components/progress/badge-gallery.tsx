import type { Achievement } from "@/types"
import { BADGES } from "@/lib/achievements/definitions"

interface BadgeGalleryProps {
  readonly achievements: readonly Achievement[]
}

export function BadgeGallery({ achievements }: BadgeGalleryProps) {
  const unlockedKeys = new Set(achievements.map((a) => a.badge_key))

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          My Badges
        </h2>
        <span className="text-sm text-[var(--muted)]">
          {achievements.length}/{BADGES.length}
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {BADGES.map((badge) => {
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
}
