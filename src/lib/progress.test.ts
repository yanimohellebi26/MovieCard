import { describe, expect, it } from "vitest"
import type { Streak } from "@/types"
import { collectionPercent } from "./score/collection"
import { refreshStreak } from "./streaks/calculator"

const DAY = 24 * 60 * 60 * 1000
const SEEDED = new Date("2026-12-14T23:24:18Z")
const daysBefore = (date: Date, days: number) => new Date(date.getTime() - days * DAY)
const stored = { current_weekly: 18, best_weekly: 18, current_monthly: 4, best_monthly: 4 } as Streak

describe("collectionPercent", () => {
  it("divides by the real catalogue size", () => {
    expect(collectionPercent(30, 341)).toBe(9)
    expect(collectionPercent(341, 341)).toBe(100)
    expect(collectionPercent(0, 0)).toBe(0)
  })
})

describe("refreshStreak", () => {
  it("expires after 7 days without a film and keeps the record", () => {
    const streak = refreshStreak(stored, [daysBefore(SEEDED, 8), daysBefore(SEEDED, 15)], SEEDED)
    expect(streak.current_weekly).toBe(0)
    expect(streak.best_weekly).toBe(18)
    expect(streak.best_monthly).toBe(4)
  })

  it("handles a user who has not watched anything", () => {
    const empty = { ...stored, best_weekly: 0, best_monthly: 0, last_watched_at: null }
    expect(refreshStreak(empty, [], SEEDED)).toMatchObject({ current_weekly: 0, best_weekly: 0, last_watched_at: null })
  })
})
