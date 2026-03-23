import type { Rarity } from "@/types"
import type { CardPalette } from "./palettes"
import { mulberry32, hashString } from "./prng"
import { determineRarity } from "./rarity"
import { generatePalette } from "./palettes"
import {
  isTraitAvailable,
  BACKGROUNDS,
  BORDERS,
  HOLO_EFFECTS,
  TEXTURES,
  ACCENTS,
  TYPOGRAPHIES,
} from "./traits"

export interface GeneratedCard {
  readonly seed: number
  readonly rarity: Rarity
  readonly traits: {
    readonly background: string
    readonly border: string
    readonly holo_effect: string
    readonly texture: string
    readonly accent: string
    readonly typography: string
  }
  readonly palette: CardPalette
}

function pickTrait(
  options: readonly { id: string; name: string; cssClass: string; rarityMin: Rarity }[],
  rarity: Rarity,
  rng: () => number
): string {
  const available = options.filter((o) => isTraitAvailable(o, rarity))
  if (available.length === 0) return options[0].id
  return available[Math.floor(rng() * available.length)].id
}

export function generateCardTraits(
  userId: string,
  movieId: string,
  timestamp: number
): GeneratedCard {
  const seedString = `${userId}-${movieId}-${timestamp}`
  const seed = hashString(seedString)
  const rng = mulberry32(seed)

  const rarity = determineRarity(rng)
  const palette = generatePalette(rng)

  const traits = {
    background: pickTrait(BACKGROUNDS, rarity, rng),
    border: pickTrait(BORDERS, rarity, rng),
    holo_effect: pickTrait(HOLO_EFFECTS, rarity, rng),
    texture: pickTrait(TEXTURES, rarity, rng),
    accent: pickTrait(ACCENTS, rarity, rng),
    typography: pickTrait(TYPOGRAPHIES, rarity, rng),
  }

  return { seed, rarity, traits, palette }
}
