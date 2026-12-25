import { describe, expect, it } from "vitest"
import accents from "@/data/accents.json"
import { seedMovies } from "@/data/seed-movies"
import { withAccents } from "./accents"
import { COUNTRY_LABELS, GENRE_LABELS, genreLabel, joinLabels, periodLabel, sortedByLabel } from "./labels"

describe("labels", () => {
  it("exist in French for every genre and country of the catalogue", () => {
    const genres = new Set(seedMovies.flatMap((m) => m.genre))
    const countries = new Set(seedMovies.flatMap((m) => m.country))
    expect([...genres].filter((g) => !(g in GENRE_LABELS))).toEqual([])
    expect([...countries].filter((c) => !(c in COUNTRY_LABELS))).toEqual([])
  })

  it("write periods in both languages", () => {
    expect(periodLabel("1967-1980", "fr")).toBe("1967–1980")
    expect(periodLabel("1998-present", "fr")).toBe("depuis 1998")
    expect(periodLabel("1998-present", "en")).toBe("since 1998")
  })

  it("follow the language, order included", () => {
    expect(joinLabels(["Horror", "War"], genreLabel, "fr")).toBe("Horreur, Guerre")
    expect(joinLabels(["Horror", "War"], genreLabel, "en")).toBe("Horror, War")
    expect(sortedByLabel(["Horror", "War"], genreLabel, "fr")).toEqual(["War", "Horror"])
  })
})

describe("withAccents", () => {
  const fold = (s: string) => s.replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")

  it("only adds accents, except in three sentences rewritten by hand", () => {
    const changed = Object.entries(accents).filter(([from, to]) => fold(from) !== fold(to))
    expect(changed.length).toBeLessThanOrEqual(3)
  })

  it("leaves an unknown, corrected or missing text alone", () => {
    expect(withAccents("Réalisatrices")).toBe("Réalisatrices")
    expect(withAccents(null)).toBeNull()
  })
})
