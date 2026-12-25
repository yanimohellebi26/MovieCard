import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildSystemPrompt, type ChatContext } from "./chat"

const EMPTY: ChatContext = { relevantMovies: [], watchedMovieTitles: [], favoriteMovies: [], totalWatched: 0 }

describe("buildSystemPrompt", () => {
  it.each(["fr", "en"] as const)("forbids offers CinéBot cannot keep, in %s", (lang) => {
    const prompt = buildSystemPrompt(EMPTY, lang)
    expect(prompt).toMatch(/cannot open a page, mark a film as watched, add it to a collection/)
    expect(prompt).toMatch(/Never offer, promise or claim/)
  })

  it.each(["fr", "en"] as const)("names the buttons as the film page writes them, in %s", (lang) => {
    const page = readFileSync("src/app/movie/[id]/movie-stage.tsx", "utf8")
    const instruction = buildSystemPrompt(EMPTY, lang).split("\n").at(-1) ?? ""
    const named = [...instruction.matchAll(/"([^"]+)"/g)].map(([, label]) => label)
    expect(named).toHaveLength(2)
    for (const label of named) expect(page).toContain(`"${label}"`)
  })
})
