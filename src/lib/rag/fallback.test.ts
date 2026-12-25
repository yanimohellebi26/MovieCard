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
    const answer = fallbackAnswer(context, "Un thriller coréen", "fr")
    expect(answer).toMatch(/^Le modèle ne répond pas/)
    expect(answer).toContain("Oldboy (2003), de Park Chan-wook. Thriller, Drame, Corée du Sud.")
  })

  it("does the same in English", () => {
    const answer = fallbackAnswer(context, "A Korean thriller", "en")
    expect(answer).toMatch(/^The model is not answering/)
    expect(answer).toContain("Oldboy (2003), by Park Chan-wook. Thriller, Drama, South Korea.")
  })

  it("tells a spent day from a silent model", () => {
    expect(fallbackAnswer(context, "Un thriller coréen", "fr", "daily-limit")).toMatch(/^CinéBot a donné toutes ses réponses/)
  })

  it("answers from the history when the question is about it", () => {
    expect(fallbackAnswer(context, "Compare deux films que j'ai vus récemment", "fr")).toContain("Parasite (2019)")
  })

  it("says so when nothing matches", () => {
    expect(fallbackAnswer({ ...context, relevantMovies: [] }, "xyz", "fr")).toContain("Aucun film ne correspond")
  })
})

describe("questions suggested by the interface", () => {
  it.each([
    ["Un thriller coréen, pour ce soir", { terms: [], genres: ["Thriller"], countries: ["South Korea"] }],
    ["A Korean thriller, for tonight", { terms: [], genres: ["Thriller"], countries: ["South Korea"] }],
    ["Recommande-moi un film court et drôle", { wantsRecommendation: true }],
    ["Recommend a short and funny film", { wantsRecommendation: true }],
    ["Compare two films I watched recently", { terms: [], aboutHistory: true }],
    ["Which Kurosawa film should I start with?", { terms: ["kurosawa"] }],
    ["Compare deux films que j'ai vus récemment", { terms: [], aboutHistory: true }],
    ["Un thriller coréen que je n'ai pas vu", { terms: [], genres: ["Thriller"], countries: ["South Korea"] }],
    ["Par quel film de Kurosawa commencer ?", { terms: ["kurosawa"] }],
  ])("understands « %s »", (question, expected) => {
    expect(parseQuestion(question)).toMatchObject(expected)
  })
})
