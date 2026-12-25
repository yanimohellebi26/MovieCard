import { describe, expect, it } from "vitest"
import { seedMovies } from "@/data/seed-movies"
import { BADGES, type UserStats } from "@/lib/achievements/definitions"
import { MOVEMENT_LABELS, MOVEMENT_LABELS_EN, movementLabel, movementNames, movementSlug, withoutOpeningCheer } from "./movements"

const usedByFilms = [...new Set(seedMovies.flatMap((m) => (m.movement ? [m.movement] : [])))]

describe("movements", () => {
  it("covers the 13 movements the catalogue uses", () => {
    expect(usedByFilms).toHaveLength(13)
  })

  it.each(usedByFilms)("gives a page to the films of %s", (name) => {
    const slug = movementSlug(name)
    expect(slug).not.toBeNull()
    expect(MOVEMENT_LABELS).toHaveProperty(slug!)
    // The page asks the database for these values: the film's own must be one of them.
    expect(movementNames(slug!)).toContain(name)
    expect(movementLabel(name, "fr")).toBe(MOVEMENT_LABELS[slug!])
    expect(movementLabel(name, "en")).toBe(MOVEMENT_LABELS_EN[slug!])
  })

  it("names every movement in both languages", () => {
    expect(Object.keys(MOVEMENT_LABELS_EN).sort()).toEqual(Object.keys(MOVEMENT_LABELS).sort())
  })

  it("accepts a slug and rejects an unknown movement", () => {
    expect(movementSlug("nouvelle-vague")).toBe("nouvelle-vague")
    expect(movementSlug("Cinéma du look")).toBeNull()
    expect(movementSlug(null)).toBeNull()
  })

  it("points every movement badge at a movement that exists", () => {
    const stats = {
      movementCounts: new Map(Object.keys(MOVEMENT_LABELS).map((slug) => [slug, 50])),
    } as unknown as UserStats
    const broken = BADGES.filter((b) => b.category === "movement" && !b.check(stats)).map((b) => b.key)
    expect(broken).toEqual([])
  })

  it("drops the opening cheer of a generated description, and only that", () => {
    expect(withoutOpeningCheer("Ah, le Cinéma Muet ! Une période fondatrice.")).toBe("Une période fondatrice.")
    const plain = "Le Montage soviétique est une révolution ! Né en 1924."
    expect(withoutOpeningCheer(plain)).toBe(plain)
  })
})
