import { describe, expect, it } from "vitest"
import { seedMovies } from "@/data/seed-movies"
import { contrastRatio } from "./contrast"
import { numberFilms, type FilmSummary } from "./catalogue"
import { marqueeRails, MAX_TITLE_RAILS } from "./marquee"
import { drawFilm, filmOfTheDay, parisDay } from "./tonight"

const films = numberFilms(
  seedMovies.map((m, i) => ({ ...m, id: `film-${i}`, runtime: 100, poster_url: "p", backdrop_url: "b" }) as unknown as FilmSummary)
)

describe("marqueeRails", () => {
  it("hangs every title of the catalogue whole, on three rails at most", () => {
    for (const { title } of films) {
      const rails = marqueeRails(title)
      expect(rails.length).toBeLessThanOrEqual(MAX_TITLE_RAILS)
      expect(rails.join(" ")).toBe(title.toLocaleUpperCase("fr"))
      // Beyond 19 letters on one rail, the letters would become too small on a phone.
      expect(Math.max(...rails.map((r) => r.length)), title).toBeLessThanOrEqual(19)
    }
  })

  it("balances the rails", () => {
    expect(marqueeRails("Breathless")).toEqual(["BREATHLESS"])
    expect(marqueeRails("In the Mood for Love")).toEqual(["IN THE MOOD", "FOR LOVE"])
  })
})

describe("numberFilms", () => {
  it("numbers the catalogue from the oldest film to the newest, without a gap", () => {
    expect(films.map((f) => f.number)).toEqual(films.map((_, i) => i + 1))
    expect(films[0].year).toBeLessThanOrEqual(films[films.length - 1].year)
  })
})

describe("the film of the evening", () => {
  it("is the same all evening and changes with the date in Paris", () => {
    const early = new Date("2026-12-23T17:00:00Z")
    expect(filmOfTheDay(films, early)).toBe(filmOfTheDay(films, new Date("2026-12-23T22:30:00Z")))
    expect(parisDay(new Date("2026-12-23T23:30:00Z"))).toBe("2026-12-24")
    const month = Array.from({ length: 30 }, (_, i) => filmOfTheDay(films, new Date(Date.UTC(2026, 0, i + 1, 12)))?.id)
    expect(new Set(month).size).toBeGreaterThan(20)
    expect(filmOfTheDay([], early)).toBeNull()
  })

  it("respects the filters and the films already refused", () => {
    const filters = { country: "Japan", decade: "1950", maxRuntime: 120 }
    const first = drawFilm(films, filters, [], () => 0)!
    expect(first.country).toContain("Japan")
    expect(first.year).toBeGreaterThanOrEqual(1950)
    expect(first.year).toBeLessThan(1960)
    expect(first.runtime).toBeLessThanOrEqual(120)
    expect(drawFilm(films, filters, [first.id], () => 0)?.id).not.toBe(first.id)
    expect(drawFilm(films, { genre: "Drama", decade: "1890" })).toBeNull()
  })
})

describe("site colours", () => {
  // Same values as src/app/globals.css
  it.each([
    ["texte sur le mur", "#f7f6f3", "#4b1622"],
    ["texte atténué sur le mur", "#dcc5c1", "#4b1622"],
    ["texte atténué sur le mur sombre", "#dcc5c1", "#3a111b"],
    ["erreur sur le mur", "#ffd2c9", "#4b1622"],
    ["texte sur papier", "#1a1416", "#f7f6f3"],
    ["texte atténué sur papier", "#5e5255", "#f7f6f3"],
    ["texte atténué sur papier gris", "#5e5255", "#ebe9e4"],
    ["lien sur papier", "#7a2233", "#f7f6f3"],
    ["erreur sur papier", "#9b1c1c", "#f7f6f3"],
  ])("%s is AA", (_, text, ground) => {
    expect(contrastRatio(text, ground)).toBeGreaterThanOrEqual(4.5)
  })
})
