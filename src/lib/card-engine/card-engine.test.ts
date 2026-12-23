import { describe, expect, it } from "vitest"
import { seedMovies } from "@/data/seed-movies"
import { contrastRatio } from "@/lib/contrast"
import type { Rarity } from "@/types"
import { RARITIES, RARITY_WEIGHTS } from "./constants"
import { cardDesign, COMPOSITIONS, INKS, PAPERS, PRINT_BY_RARITY } from "./design"
import { generateCardTraits } from "./generator"
import { hashString, mulberry32 } from "./prng"
import { determineRarity } from "./rarity"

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
    const counts: Record<Rarity, number> = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 }
    for (let i = 0; i < draws; i++) counts[determineRarity(rng)]++

    const total = Object.values(RARITY_WEIGHTS).reduce((s, w) => s + w, 0)
    for (const [rarity, weight] of Object.entries(RARITY_WEIGHTS) as [Rarity, number][]) {
      expect(Math.abs(counts[rarity] / draws - weight / total)).toBeLessThan(0.01)
    }
  })
})

describe("generateCardTraits", () => {
  it("is deterministic: same user, movie and timestamp give the same card", () => {
    const first = generateCardTraits("user-1", "movie-42", 1_700_000_000_000)
    expect(generateCardTraits("user-1", "movie-42", 1_700_000_000_000)).toEqual(first)
    expect(first.seed).toBe(hashString("user-1-movie-42-1700000000000"))
  })

  it("gives a different seed when the timestamp changes", () => {
    expect(generateCardTraits("user-1", "movie-42", 1).seed).not.toBe(generateCardTraits("user-1", "movie-42", 2).seed)
  })

  it("reaches every rarity, and the rarity alone decides the print", () => {
    const seen = new Set<Rarity>()
    for (let t = 0; t < 2_000; t++) {
      const { rarity, traits } = generateCardTraits("user-1", "movie-42", t)
      seen.add(rarity)
      expect(traits.print).toBe(PRINT_BY_RARITY[rarity])
    }
    expect(seen.size).toBe(5)
  })

  it("can be printed again from the seed and the rarity stored in the database", () => {
    const { seed, rarity, traits } = generateCardTraits("user-1", "movie-7", 5)
    expect(cardDesign(seed, rarity)).toMatchObject(traits)
  })
})

describe("cardDesign", () => {
  it("keeps the text of every card at AA contrast, for the 341 films in every rarity", () => {
    expect(seedMovies).toHaveLength(341)
    for (const film of seedMovies) {
      for (let day = 0; day < 20; day++) {
        const { seed } = generateCardTraits("user-1", film.title, day)
        for (const rarity of RARITIES) {
          const { paper, ink, inkDetail } = cardDesign(seed, rarity)
          expect(contrastRatio(ink, paper)).toBeGreaterThanOrEqual(4.5)
          expect(contrastRatio(inkDetail, paper)).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it("leaves no pair of paper and ink below AA, drawn or not", () => {
    for (const paper of PAPERS) {
      for (const ink of INKS) {
        expect(contrastRatio(ink.title, paper)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(ink.detail, paper)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it("uses every composition, about as often", () => {
    const counts = new Map<string, number>()
    for (let i = 0; i < 4_000; i++) {
      const { composition } = cardDesign(hashString(`carte-${i}`), "common")
      counts.set(composition, (counts.get(composition) ?? 0) + 1)
    }
    expect([...counts.keys()].sort()).toEqual([...COMPOSITIONS].sort())
    for (const n of counts.values()) expect(n / 4_000).toBeGreaterThan(0.2)
  })
})
