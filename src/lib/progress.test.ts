import { describe, expect, it } from "vitest"
import type { Card, Streak, UserMovie } from "@/types"
import { DEMO_USER_ID, shiftDemoCard, shiftDemoUserMovie } from "./demo"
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

describe("visitor dates", () => {
  // One film a week for 18 weeks, as in scripts/seed-visitor.ts
  const films = Array.from({ length: 18 }, (_, week) => ({
    user_id: DEMO_USER_ID,
    created_at: SEEDED.toISOString(),
    suggested_at: daysBefore(SEEDED, week * 7 + 5).toISOString(),
    watched_at: daysBefore(SEEDED, week * 7 + 3).toISOString(),
  })) as UserMovie[]

  it.each([0, 8, 400])("keeps the 18-week streak %i days after the account was filled", (days) => {
    const now = new Date(SEEDED.getTime() + days * DAY)
    const dates = films.map((f) => new Date(shiftDemoUserMovie(f, now).watched_at!))
    expect(refreshStreak(stored, dates, now)).toMatchObject({ current_weekly: 18, best_weekly: 18 })
  })

  it("moves the cards by the same amount", () => {
    const now = new Date(SEEDED.getTime() + 30 * DAY)
    const card = { user_id: DEMO_USER_ID, created_at: films[0].watched_at } as Card
    expect(shiftDemoCard(card, SEEDED.toISOString(), now).created_at).toBe(shiftDemoUserMovie(films[0], now).watched_at)
  })

  it("leaves other users and missing dates alone", () => {
    const other = { ...films[0], user_id: "someone-else" }
    expect(shiftDemoUserMovie(other)).toBe(other)
    expect(shiftDemoUserMovie({ ...films[0], watched_at: null }).watched_at).toBeNull()
  })
})
