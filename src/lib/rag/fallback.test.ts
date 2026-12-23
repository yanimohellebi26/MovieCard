import { describe, expect, it } from "vitest"
import type { Movie } from "@/types"
import type { ChatContext } from "./chat"
import { fallbackAnswer } from "./fallback"
import { parseQuestion } from "./search"

const film = {
  title: "Oldboy", year: 2003, director: "Park Chan-wook", genre: ["Thriller", "Drama"], country: ["South Korea"],
} as unknown as Movie
const context: ChatContext = {
  relevantMovies: [film], watchedMovieTitles: ["Parasite (2019) - Bong Joon-ho"], favoriteMovies: [], totalWatched: 1,
}

describe("fallbackAnswer", () => {
  it("says the model is silent, then lists the films found, in French", () => {
    const answer = fallbackAnswer(context, "Un thriller coréen")
    expect(answer).toMatch(/^Le modèle ne répond pas/)
    expect(answer).toContain("Oldboy (2003), de Park Chan-wook. Thriller, Drame, Corée du Sud.")
  })

  it("answers from the history when the question is about it", () => {
    expect(fallbackAnswer(context, "Compare deux films que j'ai vus récemment")).toContain("Parasite (2019)")
  })

  it("says so when nothing matches", () => {
    expect(fallbackAnswer({ ...context, relevantMovies: [] }, "xyz")).toContain("Aucun film ne correspond")
  })
})

describe("questions suggested by the interface", () => {
  it.each([
    ["Recommande-moi un film pour ce soir", { terms: [], wantsRecommendation: true }],
    ["Compare deux films que j'ai vus récemment", { terms: [], aboutHistory: true }],
    ["Un thriller coréen que je n'ai pas vu", { terms: [], genres: ["Thriller"], countries: ["South Korea"] }],
    ["Par quel film de Kurosawa commencer ?", { terms: ["kurosawa"] }],
  ])("understands « %s »", (question, expected) => {
    expect(parseQuestion(question)).toMatchObject(expected)
  })
})
