import type { Rarity } from "@/types"

export const RARITIES: readonly Rarity[] = ["common", "uncommon", "rare", "epic", "legendary"]

export const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 50,
  uncommon: 25,
  rare: 15,
  epic: 8,
  legendary: 2,
}
