import type { Streak } from "@/types"

export interface StreakResult {
  readonly currentWeekly: number
  readonly bestWeekly: number
  readonly currentMonthly: number
  readonly bestMonthly: number
  readonly isStreakActive: boolean
  readonly daysUntilBreak: number
}

/**
 * Calculate weekly and monthly streaks from a list of watch dates.
 * Weekly streak: at least 1 film in each consecutive 7-day period.
 * Monthly streak: at least 4 films in each consecutive 30-day period.
 */
export function calculateStreak(
  watchedDates: readonly Date[],
  now: Date = new Date()
): StreakResult {
  if (watchedDates.length === 0) {
    return {
      currentWeekly: 0,
      bestWeekly: 0,
      currentMonthly: 0,
      bestMonthly: 0,
      isStreakActive: false,
      daysUntilBreak: 0,
    }
  }

  const sorted = [...watchedDates].sort((a, b) => a.getTime() - b.getTime())

  // Weekly streak
  const { current: currentWeekly, best: bestWeekly } = calculatePeriodStreak(sorted, 7, 1, now)

  // Monthly streak
  const { current: currentMonthly, best: bestMonthly } = calculatePeriodStreak(sorted, 30, 4, now)

  // Days until weekly streak breaks
  const lastWatched = sorted[sorted.length - 1]
  const daysSinceLast = Math.floor(
    (now.getTime() - lastWatched.getTime()) / (1000 * 60 * 60 * 24)
  )
  const daysUntilBreak = Math.max(0, 7 - daysSinceLast)

  return {
    currentWeekly,
    bestWeekly: Math.max(bestWeekly, currentWeekly),
    currentMonthly,
    bestMonthly: Math.max(bestMonthly, currentMonthly),
    isStreakActive: currentWeekly > 0 && daysUntilBreak > 0,
    daysUntilBreak,
  }
}

/**
 * Stored streaks are only written after a review: recompute the current ones when reading,
 * so that they expire, and keep the stored records.
 */
export function refreshStreak(
  stored: Streak,
  watchedDates: readonly Date[],
  now: Date = new Date()
): Streak {
  const result = calculateStreak(watchedDates, now)
  const latest = Math.max(...watchedDates.map((d) => d.getTime()))
  return {
    ...stored,
    current_weekly: result.currentWeekly,
    best_weekly: Math.max(stored.best_weekly, result.bestWeekly),
    current_monthly: result.currentMonthly,
    best_monthly: Math.max(stored.best_monthly, result.bestMonthly),
    last_watched_at: watchedDates.length > 0 ? new Date(latest).toISOString() : stored.last_watched_at,
  }
}

function calculatePeriodStreak(
  sortedDates: readonly Date[],
  periodDays: number,
  minPerPeriod: number,
  now: Date
): { current: number; best: number } {
  const periodMs = periodDays * 24 * 60 * 60 * 1000

  // Work backwards from now
  let currentStreak = 0
  let bestStreak = 0
  let periodEnd = now.getTime()
  let periodStart = periodEnd - periodMs

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const countInPeriod = sortedDates.filter(
      (d) => d.getTime() >= periodStart && d.getTime() < periodEnd
    ).length

    if (countInPeriod >= minPerPeriod) {
      currentStreak++
      bestStreak = Math.max(bestStreak, currentStreak)
      periodEnd = periodStart
      periodStart = periodEnd - periodMs
    } else {
      break
    }

    // Don't go further back than the earliest date
    if (periodStart < sortedDates[0].getTime() - periodMs) break
  }

  // Also scan forward through history for best streak
  let streak = 0
  let scanEnd = sortedDates[0].getTime() + periodMs

  for (let i = 0; scanEnd <= now.getTime() + periodMs; scanEnd += periodMs) {
    const scanStart = scanEnd - periodMs
    let count = 0
    while (i < sortedDates.length && sortedDates[i].getTime() < scanEnd) {
      if (sortedDates[i].getTime() >= scanStart) count++
      i++
    }
    // Reset index for overlapping periods
    if (i > 0) i = sortedDates.findIndex((d) => d.getTime() >= scanEnd)
    if (i === -1) i = sortedDates.length

    if (count >= minPerPeriod) {
      streak++
      bestStreak = Math.max(bestStreak, streak)
    } else {
      streak = 0
    }
  }

  return { current: currentStreak, best: bestStreak }
}
