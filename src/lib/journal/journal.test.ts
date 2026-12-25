import { describe, expect, it } from "vitest"
import type { CatalogueFilm } from "@/lib/catalogue"
import { exampleJournal } from "./example"
import { journalFromOldCards, parseJournal, planFilm, reviewFilm, watchFilm, type Journal } from "./journal"
import { progressOf, recapOf } from "./summary"

const NOW = Date.parse("2026-12-25T20:00:00Z")
const NO_SETS = { journeys: [], challenges: [] }
const film = (id: string, year = 2003): CatalogueFilm => ({
  id, title: id, original_title: null, year, director: "Park Chan-wook", country: ["South Korea"], genre: ["Thriller"],
  runtime: 120, poster_url: null, backdrop_url: null, movement: null, imdb_rating: null, language: "ko", number: 1,
})

describe("the journal", () => {
  it("goes from planned to watched, with one card and no second draw", () => {
    const planned = planFilm([], "a")
    expect(planned[0]).toMatchObject({ status: "watching", card: null })
    const watched = watchFilm(planned, "a", NOW)
    expect(watched).toHaveLength(1)
    expect(watched[0]).toMatchObject({ status: "watched", card: { serial: 1 } })
    expect(watchFilm(watched, "a", NOW + 1000)).toBe(watched)
    expect(watchFilm(watched, "b", NOW)[0].card?.serial).toBe(2)
  })

  it("keeps the card when a review is added or changed", () => {
    const first = reviewFilm([], "a", 8, "  Bien  ", NOW)
    expect(first[0]).toMatchObject({ rating: 8, comment: "Bien", status: "watched" })
    const second = reviewFilm(first, "a", 6, "", NOW + 1000)
    expect(second[0]).toMatchObject({ rating: 6, comment: null, card: first[0].card })
  })

  it("comes back the same from the storage", () => {
    const journal = reviewFilm(planFilm([], "b"), "a", 8, "Bien", NOW)
    expect(parseJournal(JSON.stringify(journal))).toEqual(journal)
  })

  it.each([null, "", "{", "3", "{}", '[null, 4, {"filmId":""}, {"filmId":"a","status":"other"}]'])(
    "survives a damaged storage: %s",
    (text) => expect(parseJournal(text)).toEqual([])
  )

  it("drops only the damaged parts of an entry", () => {
    const [entry] = parseJournal('[{"filmId":"a","status":"watched","watchedAt":"never","rating":42,"card":{"seed":"x"}}]')
    expect(entry).toEqual({ filmId: "a", status: "watched", watchedAt: null, rating: null, comment: null, card: null })
  })

  it("takes over the cards won before the journal existed", () => {
    const card = (seed: number, day: string) => ({
      card: { seed, rarity: "rare", created_at: `2026-12-${day}T10:00:00Z` }, film: { id: `film-${seed}` },
    })
    const journal = journalFromOldCards(JSON.stringify([card(2, "20"), card(1, "19")]))
    expect(journal.map((e) => [e.filmId, e.status, e.card?.serial])).toEqual([
      ["film-2", "watched", 2],
      ["film-1", "watched", 1],
    ])
  })
})

describe("progressOf and recapOf", () => {
  it("start at zero", () => {
    expect(progressOf([], [film("a")], NO_SETS)).toMatchObject({ watched: 0, score: { total: 0, level: 1 }, badges: [] })
    expect(recapOf([], [film("a")], 2026)).toMatchObject({ films: 0, best: null, favourite: null })
  })

  it("count the first film", () => {
    const journal = reviewFilm([], "a", 9, null, NOW)
    const progress = progressOf(journal, [film("a")], NO_SETS, undefined, new Date(NOW + 1000))
    expect(progress).toMatchObject({ watched: 1, cards: 1, minutes: 120, averageRating: 9, currentWeeks: 1 })
    expect(progress.badges).toContain("first_step")
    expect(recapOf(journal, [film("a")], 2026)).toMatchObject({ films: 1, hours: 2, best: { rating: 9 } })
  })

  it("count a journey once all its films are seen", () => {
    const films = [film("a"), film("b")]
    const sets = { journeys: [["a", "b"]], challenges: [] }
    const one: Journal = watchFilm([], "a", NOW)
    expect(progressOf(one, films, sets).score.journeyCompletion).toBe(0)
    expect(progressOf(watchFilm(one, "b", NOW), films, sets).score.journeyCompletion).toBe(10)
  })
})

describe("the example collection", () => {
  it.each([0, 8, 400])("keeps its 18-week streak %i days later", (days) => {
    const now = NOW + days * 24 * 60 * 60 * 1000
    const journal = exampleJournal(now)
    expect(new Set(journal.map((e) => e.filmId)).size).toBe(30)
    const progress = progressOf(journal, journal.map((e) => film(e.filmId)), NO_SETS, undefined, new Date(now))
    expect(progress).toMatchObject({ watched: 30, cards: 30, currentWeeks: 18 })
  })
})
