import type { SupabaseClient } from "@supabase/supabase-js"
import type { Achievement } from "@/types"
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
    return {
      totalWatched: 0,
      uniqueCountries: 0,
      uniqueGenres: 0,
      pre1970Count: 0,
      maxDirectorCount: 0,
      maxWeekendCount: 0,
      commentsCount: 0,
      bestWeekly: 0,
      totalCards: 0,
      legendaryCards: 0,
    }
  }

  const { data: movies } = await supabase
    .from("movies")
    .select("id, genre, country, director, year")
    .in("id", watchedMovieIds)

  const countries = new Set<string>()
  const genres = new Set<string>()
  const directorCounts = new Map<string, number>()
  let pre1970 = 0

  for (const m of movies ?? []) {
    for (const c of m.country ?? []) countries.add(c)
    for (const g of m.genre ?? []) genres.add(g)
    directorCounts.set(m.director, (directorCounts.get(m.director) ?? 0) + 1)
    if (m.year < 1970) pre1970++
  }

  const maxDirectorCount = Math.max(0, ...directorCounts.values())
  const commentsCount = (userMovies ?? []).filter((um) => um.comment).length

  // Streak
  const { data: streak } = await supabase
    .from("streaks")
    .select("best_weekly")
    .eq("user_id", userId)
    .single()

  // Cards
  const rarityCounts = await countCardsByRarity(supabase, userId)
  const totalCards = Object.values(rarityCounts).reduce((s, n) => s + n, 0)

  return {
    totalWatched: watchedMovieIds.length,
    uniqueCountries: countries.size,
    uniqueGenres: genres.size,
    pre1970Count: pre1970,
    maxDirectorCount,
    maxWeekendCount: 0, // TODO: implement weekend detection
    commentsCount,
    bestWeekly: streak?.best_weekly ?? 0,
    totalCards,
    legendaryCards: rarityCounts.legendary,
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
