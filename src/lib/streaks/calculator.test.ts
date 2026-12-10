import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { calculateStreak } from "./calculator"

const NOW = new Date("2026-06-15T20:00:00Z")
const DAY = 24 * 60 * 60 * 1000
const daysAgo = (n: number) => new Date(NOW.getTime() - n * DAY)

describe("calculateStreak", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns an inactive, empty streak when nothing has been watched", () => {
    expect(calculateStreak([])).toEqual({
      currentWeekly: 0,
      bestWeekly: 0,
      currentMonthly: 0,
      bestMonthly: 0,
      isStreakActive: false,
      daysUntilBreak: 0,
    })
  })

  it("counts consecutive 7-day windows that each contain at least one film", () => {
    // One film in each of the last three weeks, then a gap
    const result = calculateStreak([daysAgo(15), daysAgo(0.05), daysAgo(8)])

    expect(result.currentWeekly).toBe(3)
    expect(result.bestWeekly).toBeGreaterThanOrEqual(3)
    expect(result.isStreakActive).toBe(true)
    expect(result.daysUntilBreak).toBe(7)
  })

  it("breaks the weekly streak after 7 days without a film", () => {
    const result = calculateStreak([daysAgo(10), daysAgo(12)])

    expect(result.currentWeekly).toBe(0)
    expect(result.daysUntilBreak).toBe(0)
    expect(result.isStreakActive).toBe(false)
  })

  it("requires four films in a 30-day window for the monthly streak", () => {
    expect(calculateStreak([daysAgo(1), daysAgo(3), daysAgo(5)]).currentMonthly).toBe(0)
    expect(calculateStreak([daysAgo(1), daysAgo(3), daysAgo(5), daysAgo(9)]).currentMonthly).toBe(1)
  })

  it("remembers the best past weekly streak even when the current one is broken", () => {
    // Five consecutive weeks of watching, about a year ago, nothing since
    const start = daysAgo(365)
    const history = [0, 7, 14, 21, 28].map((d) => new Date(start.getTime() + d * DAY))

    const result = calculateStreak(history)

    expect(result.currentWeekly).toBe(0)
    expect(result.bestWeekly).toBe(5)
    expect(result.isStreakActive).toBe(false)
  })
})
