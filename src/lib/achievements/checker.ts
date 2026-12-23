import type { SupabaseClient } from "@supabase/supabase-js"
import type { Achievement } from "@/types"
import { movementSlug } from "@/lib/movements"
import { BADGES, type UserStats } from "./definitions"
import { getAchievements, unlockAchievement } from "@/lib/supabase/queries/achievements"
import { countCardsByRarity } from "@/lib/supabase/queries/cards"

/**
 * Compute user stats from the database
 */
export async function computeUserStats(
  supabase: SupabaseClient,
  userId: string
): Promise<UserStats> {
  // Get watched movies with details
  const { data: userMovies } = await supabase
    .from("user_movies")
    .select("movie_id, comment, watched_at")
    .eq("user_id", userId)
    .eq("status", "watched")

  const watchedMovieIds = (userMovies ?? []).map((um) => um.movie_id)

  if (watchedMovieIds.length === 0) {
    return emptyStats()
  }

  const { data: movies } = await supabase
    .from("movies")
    .select("id, genre, country, director, year, movement, language, runtime")
    .in("id", watchedMovieIds)

  const countries = new Set<string>()
  const genres = new Set<string>()
  const languages = new Set<string>()
  const directorCounts = new Map<string, number>()
  const movementCounts = new Map<string, number>()
  const decadeCounts = new Map<number, number>()
  let pre1970 = 0
  let pre1930 = 0
  let post2010 = 0
  let longestRuntime = 0
  let totalRuntime = 0

  for (const m of movies ?? []) {
    for (const c of m.country ?? []) countries.add(c)
    for (const g of m.genre ?? []) genres.add(g)
    if (m.language) languages.add(m.language)
    if (m.director) {
      directorCounts.set(m.director, (directorCounts.get(m.director) ?? 0) + 1)
    }
    const movement = movementSlug(m.movement)
    if (movement) {
      movementCounts.set(movement, (movementCounts.get(movement) ?? 0) + 1)
    }
    if (m.year) {
      const decade = Math.floor(m.year / 10) * 10
      decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1)
      if (m.year < 1970) pre1970++
      if (m.year < 1930) pre1930++
      if (m.year >= 2010) post2010++
    }
    if (m.runtime) {
      longestRuntime = Math.max(longestRuntime, m.runtime)
      totalRuntime += m.runtime
    }
  }

  const maxDirectorCount = Math.max(0, ...directorCounts.values())
  const commentsCount = (userMovies ?? []).filter((um) => um.comment).length

  // Compute max films in a single week
  const maxFilmsInWeek = computeMaxFilmsInWeek(userMovies ?? [])

  // Streak
  const { data: streak } = await supabase
    .from("streaks")
    .select("best_weekly")
    .eq("user_id", userId)
    .single()

  // Cards
  const rarityCounts = await countCardsByRarity(supabase, userId)
  const totalCards = Object.values(rarityCounts).reduce((s, n) => s + n, 0)

  // Journeys
  const [{ data: completedJourneys }, { data: startedJourneys }] = await Promise.all([
    supabase
      .from("user_journeys")
      .select("id")
      .eq("user_id", userId)
      .not("completed_at", "is", null),
    supabase
      .from("user_journeys")
      .select("id")
      .eq("user_id", userId),
  ])

  // Challenges
  const { data: completedChallenges } = await supabase
    .from("user_challenges")
    .select("id")
    .eq("user_id", userId)
    .not("completed_at", "is", null)

  return {
    totalWatched: watchedMovieIds.length,
    uniqueCountries: countries.size,
    uniqueGenres: genres.size,
    uniqueLanguages: languages.size,
    pre1970Count: pre1970,
    pre1930Count: pre1930,
    post2010Count: post2010,
    maxDirectorCount,
    maxWeekendCount: 0,
    commentsCount,
    bestWeekly: streak?.best_weekly ?? 0,
    totalCards,
    legendaryCards: rarityCounts.legendary,
    epicCards: rarityCounts.epic,
    rareCards: rarityCounts.rare,
    movementCounts,
    directorCounts,
    decadeCounts,
    completedJourneys: completedJourneys?.length ?? 0,
    startedJourneys: startedJourneys?.length ?? 0,
    longestFilmRuntime: longestRuntime,
    totalRuntimeMinutes: totalRuntime,
    completedChallenges: completedChallenges?.length ?? 0,
    maxFilmsInWeek,
  }
}

/**
 * Check all badges and unlock any new ones
 */
export async function checkAchievements(
  supabase: SupabaseClient,
  userId: string
): Promise<Achievement[]> {
  const [stats, existing] = await Promise.all([
    computeUserStats(supabase, userId),
    getAchievements(supabase, userId),
  ])

  const unlockedKeys = new Set(existing.map((a) => a.badge_key))
  const newAchievements: Achievement[] = []

  for (const badge of BADGES) {
    if (unlockedKeys.has(badge.key)) continue
    if (badge.check(stats)) {
      const achievement = await unlockAchievement(
        supabase,
        userId,
        badge.key,
        badge.name,
        badge.description
      )
      newAchievements.push(achievement)
    }
  }

  return newAchievements
}

function emptyStats(): UserStats {
  return {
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
}

function computeMaxFilmsInWeek(
  userMovies: readonly { readonly watched_at: string | null }[]
): number {
  const dates = userMovies
    .filter((um) => um.watched_at)
    .map((um) => new Date(um.watched_at!).getTime())
    .sort((a, b) => a - b)

  if (dates.length === 0) return 0

  const WEEK_MS = 7 * 24 * 60 * 60 * 1000
  let max = 1

  for (let i = 0; i < dates.length; i++) {
    let count = 1
    for (let j = i + 1; j < dates.length; j++) {
      if (dates[j] - dates[i] <= WEEK_MS) {
        count++
      } else {
        break
      }
    }
    max = Math.max(max, count)
  }

  return max
}
