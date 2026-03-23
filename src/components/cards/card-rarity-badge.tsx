import type { Rarity } from "@/types"
import { RARITY_LABELS, RARITY_COLORS } from "@/lib/card-engine/constants"

interface CardRarityBadgeProps {
  readonly rarity: Rarity
  readonly size?: "sm" | "md"
}

export function CardRarityBadge({ rarity, size = "sm" }: CardRarityBadgeProps) {
  const color = RARITY_COLORS[rarity]
  const label = RARITY_LABELS[rarity]

  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-full font-semibold uppercase tracking-wider
        ${size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"}
      `}
      style={{
        color,
        backgroundColor: `${color}20`,
        border: `1px solid ${color}40`,
      }}
    >
      <span
        className="inline-block rounded-full"
        style={{
          width: size === "sm" ? 6 : 8,
          height: size === "sm" ? 6 : 8,
          backgroundColor: color,
        }}
      />
      {label}
    </span>
  )
}
