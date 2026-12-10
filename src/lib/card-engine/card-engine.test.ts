import { describe, expect, it } from "vitest"
import type { Rarity } from "@/types"
import { RARITY_WEIGHTS } from "./constants"
import { generateCardTraits } from "./generator"
import { hashString, mulberry32 } from "./prng"
import { determineRarity } from "./rarity"
import {
  ACCENTS,
  BACKGROUNDS,
  BORDERS,
  HOLO_EFFECTS,
  TEXTURES,
  TYPOGRAPHIES,
  isTraitAvailable,
  type TraitOption,
} from "./traits"

describe("prng", () => {
  it("hashString is stable and returns an unsigned 32-bit integer", () => {
    const h = hashString("user-1-movie-42-1700000000000")
    expect(h).toBe(hashString("user-1-movie-42-1700000000000"))
    expect(Number.isInteger(h)).toBe(true)
    expect(h).toBeGreaterThanOrEqual(0)
    expect(h).toBeLessThan(2 ** 32)
    expect(hashString("a")).not.toBe(hashString("b"))
  })

  it("mulberry32 replays the same sequence for the same seed, within [0, 1)", () => {
    const a = mulberry32(1234)
    const b = mulberry32(1234)
    const seqA = Array.from({ length: 1000 }, a)
    const seqB = Array.from({ length: 1000 }, b)

    expect(seqA).toEqual(seqB)
    for (const x of seqA) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
    expect(Array.from({ length: 5 }, mulberry32(1235))).not.toEqual(seqA.slice(0, 5))
  })
})

describe("determineRarity", () => {
  const fixed = (value: number) => () => value

  it("maps the roll onto the cumulative weight table", () => {
    // Weights: common 50, uncommon 25, rare 15, epic 8, legendary 2 (total 100)
    expect(determineRarity(fixed(0))).toBe("common")
    expect(determineRarity(fixed(0.5))).toBe("common")
    expect(determineRarity(fixed(0.51))).toBe("uncommon")
    expect(determineRarity(fixed(0.75))).toBe("uncommon")
    expect(determineRarity(fixed(0.76))).toBe("rare")
    expect(determineRarity(fixed(0.9))).toBe("rare")
    expect(determineRarity(fixed(0.91))).toBe("epic")
    expect(determineRarity(fixed(0.98))).toBe("epic")
    expect(determineRarity(fixed(0.99))).toBe("legendary")
    expect(determineRarity(fixed(0.999999))).toBe("legendary")
  })

  it("draws rarities in proportion to their weights", () => {
    const rng = mulberry32(42)
    const draws = 20_000
    const counts: Record<Rarity, number> = {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    }
    for (let i = 0; i < draws; i++) counts[determineRarity(rng)]++

    const total = Object.values(RARITY_WEIGHTS).reduce((s, w) => s + w, 0)
    for (const [rarity, weight] of Object.entries(RARITY_WEIGHTS) as [Rarity, number][]) {
      const expected = weight / total
      expect(Math.abs(counts[rarity] / draws - expected)).toBeLessThan(0.01)
    }
  })
})

describe("generateCardTraits", () => {
  const TRAIT_TABLES: Record<string, readonly TraitOption[]> = {
    background: BACKGROUNDS,
    border: BORDERS,
    holo_effect: HOLO_EFFECTS,
    texture: TEXTURES,
    accent: ACCENTS,
    typography: TYPOGRAPHIES,
  }

  it("is deterministic: same user, movie and timestamp give the same card", () => {
    const first = generateCardTraits("user-1", "movie-42", 1_700_000_000_000)
    const second = generateCardTraits("user-1", "movie-42", 1_700_000_000_000)
    expect(second).toEqual(first)
    expect(first.seed).toBe(hashString("user-1-movie-42-1700000000000"))
  })

  it("gives a different seed when the timestamp changes", () => {
    const a = generateCardTraits("user-1", "movie-42", 1)
    const b = generateCardTraits("user-1", "movie-42", 2)
    expect(a.seed).not.toBe(b.seed)
  })

  it("never assigns a trait above the card's rarity, and emits valid hex colours", () => {
    const seenRarities = new Set<Rarity>()

    for (let t = 0; t < 2_000; t++) {
      const card = generateCardTraits("user-1", "movie-42", t)
      seenRarities.add(card.rarity)

      for (const [slot, table] of Object.entries(TRAIT_TABLES)) {
        const id = card.traits[slot as keyof typeof card.traits]
        const option = table.find((o) => o.id === id)
        expect(option, `${slot}=${id}`).toBeDefined()
        expect(isTraitAvailable(option!, card.rarity)).toBe(true)
      }

      for (const colour of Object.values(card.palette)) {
        expect(colour).toMatch(/^#[0-9a-f]{6}$/)
      }
    }

    // 2 000 draws are enough to hit every rarity tier at least once
    expect(seenRarities.size).toBe(5)
  })
})
