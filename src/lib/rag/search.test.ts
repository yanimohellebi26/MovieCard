import { describe, expect, it, vi } from "vitest"
import type { Movie } from "@/types"
import { seedMovies } from "@/data/seed-movies"
import filmEmbeddings from "@/data/film-embeddings.json"
import { retrieveFilms } from "./chat"
import { buildFilmIndex, fuseRankings, normalizeText, parseQuestion, searchFilms } from "./search"
import { decodeVector, rankByVector } from "./vectors"

// The 341 films of the real catalogue, without the texts TMDB adds.
const films = seedMovies.map((m, i) => ({
  id: `film-${i}`, synopsis: null, imdb_rating: null, main_cast: [],
  original_title: null, movement: null, language: null, ...m,
})) as unknown as Movie[]
const index = buildFilmIndex(films)
const titles = (question: string) => searchFilms(index, question).map((r) => r.film.title)

describe("CineBot search", () => {
  it("keeps accented letters", () => {
    expect(normalizeText("Amélie, 8½ & Kieślowski")).toBe("amelie 8 1 2 kieslowski")
    expect(titles("Tell me about Amélie")[0]).toBe("Amélie")
    expect(titles("tell me about amelie")[0]).toBe("Amélie")
    expect(titles("Which Agnès Varda film should I start with?")[0]).toBe("Cléo from 5 to 7")
  })

  it("uses every useful word, not the first one only", () => {
    expect(titles("Who directed Seven Samurai?")[0]).toBe("Seven Samurai")
  })

  it("reads country, genre and decade from the question", () => {
    expect(parseQuestion("Recommend a Korean thriller")).toMatchObject({
      countries: ["South Korea"], genres: ["Thriller"], terms: [], wantsRecommendation: true,
    })
    const korean = searchFilms(index, "Recommend a Korean thriller").map((r) => r.film)
    expect(korean).toHaveLength(5)
    expect(korean.every((f) => f.country.includes("South Korea") && f.genre.includes("Thriller"))).toBe(true)

    const sixties = searchFilms(index, "An Italian film from the 1960s").map((r) => r.film)
    expect(sixties.every((f) => f.country.includes("Italy") && Math.floor(f.year / 10) === 196)).toBe(true)
  })

  it.each([["the 60s", 1960], ["the 1990's", 1990], ["les années 80", 1980], ["the seventies", 1970], ["the 2010s", 2010]])(
    "parses the decade in %s", (text, decade) => {
      expect(parseQuestion(`A film from ${text}`).decades).toEqual([decade])
    })

  it("searches the original title", () => {
    expect(titles("What happens in Le Salaire de la peur?")[0]).toBe("The Wages of Fear")
  })

  it("does not mistake a common word for a one-word title", () => {
    expect(titles("Tell me about Her")[0]).toBe("Her")
    expect(titles("tell me about her films")).not.toContain("Her")
  })
})

describe("retrieveFilms", () => {
  const korean = films.filter((f) => f.country.includes("South Korea") && f.genre.includes("Thriller"))

  it("leaves out watched films for a recommendation only", async () => {
    const parasite = films.find((f) => f.title === "Parasite")!
    const recommended = await retrieveFilms(index, "Recommend a Korean thriller", [parasite, korean[0]])
    expect(recommended).not.toContain(parasite)
    expect(recommended).not.toContain(korean[0])
    expect((await retrieveFilms(index, "Tell me about Parasite", [parasite]))[0]).toBe(parasite)
  })

  it("draws at random among unwatched films when the question gives no criterion", async () => {
    const watched = films.slice(0, 300)
    const picks = await retrieveFilms(index, "Recommend a film for tonight", watched)
    expect(picks).toHaveLength(10)
    expect(picks.some((f) => watched.includes(f))).toBe(false)
    expect(new Set(picks).size).toBe(10)
  })

  it("answers questions about the history with the latest films", async () => {
    const watched = films.slice(20, 40)
    expect(await retrieveFilms(index, "Compare two films I've watched recently", watched)).toEqual(watched.slice(0, 5))
  })

  it("falls back to keywords when the question cannot be embedded", async () => {
    const embed = vi.fn().mockResolvedValue(null)
    expect((await retrieveFilms(index, "Who directed Seven Samurai?", [], embed))[0].title).toBe("Seven Samurai")
    expect(embed).toHaveBeenCalledOnce()
  })

  it("never returns a watched film through the embeddings", async () => {
    const [id, encoded] = Object.entries(filmEmbeddings.films)[0]
    const watched = { ...films[0], id }
    const embed = async () => decodeVector(encoded)
    const catalogue = buildFilmIndex([watched, ...films.slice(1)])
    expect((await retrieveFilms(catalogue, "Tell me about zzz", [watched], embed))[0].id).toBe(id)
    expect((await retrieveFilms(catalogue, "Recommend zzz", [watched], embed)).map((f) => f.id)).not.toContain(id)
  })
})

describe("vectors", () => {
  it("stores one vector per catalogue film", () => {
    const vectors = Object.values(filmEmbeddings.films)
    expect(vectors).toHaveLength(seedMovies.length)
    expect(decodeVector(vectors[0])).toHaveLength(filmEmbeddings.dimensions)
  })

  it("ranks by cosine similarity and fuses rankings", () => {
    const vectors = new Map([["a", [1, 0]], ["b", [0, 1]]])
    expect(rankByVector([{ id: "a" }, { id: "b" }, { id: "c" }], vectors, [0.1, 0.9], 5)).toEqual([{ id: "b" }, { id: "a" }])
    expect(fuseRankings([["x", "y"], ["y", "z"]])).toEqual(["y", "x", "z"])
  })
})
