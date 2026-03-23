import type { Rarity } from "@/types"
import { RARITY_WEIGHTS } from "./constants"

/**
 * Détermine la rareté via sélection pondérée
 */
export function determineRarity(rng: () => number): Rarity {
  const entries = Object.entries(RARITY_WEIGHTS) as [Rarity, number][]
  const total = entries.reduce((sum, [, w]) => sum + w, 0)
  let roll = rng() * total

  for (const [rarity, weight] of entries) {
    roll -= weight
    if (roll <= 0) return rarity
  }

  return "common"
}
