import { describe, expect, it } from "vitest"
import { BADGES, type UserStats } from "./definitions"

const EMPTY_STATS: UserStats = {
  totalWatched: 0,
  uniqueCountries: 0,
  uniqueGenres: 0,
  uniqueLanguages: 0,
  pre1970Count: 0,
  pre1930Count: 0,
  post2010Count: 0,
  maxDirectorCount: 0,
  maxWeekendCount: 0,
  commentsCount: 0,
  bestWeekly: 0,
  totalCards: 0,
  legendaryCards: 0,
  epicCards: 0,
  rareCards: 0,
  movementCounts: new Map(),
  directorCounts: new Map(),
  decadeCounts: new Map(),
  completedJourneys: 0,
  startedJourneys: 0,
  longestFilmRuntime: 0,
  totalRuntimeMinutes: 0,
  completedChallenges: 0,
  maxFilmsInWeek: 0,
}

const badge = (key: string) => {
  const found = BADGES.find((b) => b.key === key)
  if (!found) throw new Error(`Unknown badge ${key}`)
  return found
}

describe("achievement badges", () => {
  it("have unique keys", () => {
    const keys = BADGES.map((b) => b.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it("unlock nothing for a brand-new user", () => {
    const unlocked = BADGES.filter((b) => b.check(EMPTY_STATS)).map((b) => b.key)
    expect(unlocked).toEqual([])
  })

  it("unlock the watch-count milestones exactly at their threshold", () => {
    const withWatched = (n: number): UserStats => ({ ...EMPTY_STATS, totalWatched: n })

    expect(badge("first_step").check(withWatched(1))).toBe(true)
    expect(badge("cinephile_10").check(withWatched(9))).toBe(false)
    expect(badge("cinephile_10").check(withWatched(10))).toBe(true)
    expect(badge("passione_25").check(withWatched(24))).toBe(false)
    expect(badge("passione_25").check(withWatched(25))).toBe(true)
    expect(badge("cinephile_50").check(withWatched(50))).toBe(true)
  })

  it("unlock movement badges from the per-movement film count", () => {
    const withMovement = (slug: string, n: number): UserStats => ({
      ...EMPTY_STATS,
      movementCounts: new Map([[slug, n]]),
    })

    expect(badge("mv_nouvelle_vague").check(withMovement("nouvelle-vague", 3))).toBe(false)
    expect(badge("mv_nouvelle_vague").check(withMovement("nouvelle-vague", 4))).toBe(true)
    // Films from another movement do not count
    expect(badge("mv_nouvelle_vague").check(withMovement("film-noir", 10))).toBe(false)
  })

  it("unlock director badges from the per-director film count", () => {
    const withDirector = (name: string, n: number): UserStats => ({
      ...EMPTY_STATS,
      directorCounts: new Map([[name, n]]),
    })

    expect(badge("dir_kurosawa").check(withDirector("Akira Kurosawa", 4))).toBe(false)
    expect(badge("dir_kurosawa").check(withDirector("Akira Kurosawa", 5))).toBe(true)
    expect(badge("dir_kurosawa").check(withDirector("Stanley Kubrick", 5))).toBe(false)
  })
})
