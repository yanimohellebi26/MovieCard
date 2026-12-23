import type { CardTraits, Rarity } from "@/types"
import { cardDesign } from "./design"
import { hashString, mulberry32 } from "./prng"
import { determineRarity } from "./rarity"

export interface GeneratedCard {
  readonly seed: number
  readonly rarity: Rarity
  /** Stored with the card for reading in the database; the card itself is redrawn from the seed. */
  readonly traits: CardTraits
}

export function generateCardTraits(userId: string, movieId: string, timestamp: number): GeneratedCard {
  const seed = hashString(`${userId}-${movieId}-${timestamp}`)
  const rarity = determineRarity(mulberry32(seed))
  const { print, composition, paper, ink } = cardDesign(seed, rarity)
  return { seed, rarity, traits: { print, composition, paper, ink } }
}
