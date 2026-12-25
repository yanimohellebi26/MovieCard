import { NextResponse, type NextRequest } from "next/server"
import { checkAchievements } from "@/lib/achievements/checker"
import { isUuid, readObject, refuse } from "@/lib/api/input"
import { requestLanguage } from "@/lib/i18n/server"
import { MAX_COMMENT } from "@/lib/journal/journal"
import { calculateStreak } from "@/lib/streaks/calculator"
import { getAccount } from "@/lib/supabase/account"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { ensureStreak, updateStreak } from "@/lib/supabase/queries/streaks"
import { createUserMovie, getUserMovies, updateUserMovie } from "@/lib/supabase/queries/user-movies"

export async function POST(request: NextRequest) {
  const { t } = requestLanguage(request)
  const { supabase, account: user } = await getAccount()
  if (!user) return refuse(401, t("Connectez-vous d'abord.", "Sign in first."))

  const body = await readObject(request)
  const movieId = body?.movieId
  const rating = body?.rating
  const comment = body?.comment
  if (!isUuid(movieId) || !Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 10) {
    return refuse(400, t("Il faut un film et une note de 1 à 10.", "A film and a rating from 1 to 10 are needed."))
  }
  if (comment !== undefined && (typeof comment !== "string" || comment.length > MAX_COMMENT)) {
    return refuse(400, t(`L'avis ne peut pas dépasser ${MAX_COMMENT} caractères.`, `The review cannot exceed ${MAX_COMMENT} characters.`))
  }
  if (!(await getMovieById(supabase, movieId))) return refuse(404, t("Film introuvable.", "Film not found."))
  const review = { rating: rating as number, comment: comment as string | undefined }

  // Ensure the user_movie exists
  const { data: existing } = await supabase
    .from("user_movies")
    .select("id")
    .eq("user_id", user.id)
    .eq("movie_id", movieId)
    .single()

  let userMovie
  if (existing) {
    userMovie = await updateUserMovie(supabase, user.id, movieId, {
      status: "watched",
      ...review,
    })
  } else {
    userMovie = await createUserMovie(supabase, user.id, movieId, "watched")
    userMovie = await updateUserMovie(supabase, user.id, movieId, review)
  }

  // Recalculate streak
  let streakUpdated = false
  try {
    const watchedMovies = await getUserMovies(supabase, user.id, "watched")
    const watchedDates = watchedMovies
      .filter((um) => um.watched_at)
      .map((um) => new Date(um.watched_at!))

    const streakResult = calculateStreak(watchedDates)
    const stored = await ensureStreak(supabase, user.id)
    await updateStreak(supabase, user.id, {
      current_weekly: streakResult.currentWeekly,
      best_weekly: Math.max(stored.best_weekly, streakResult.bestWeekly),
      current_monthly: streakResult.currentMonthly,
      best_monthly: Math.max(stored.best_monthly, streakResult.bestMonthly),
      last_watched_at: new Date().toISOString(),
    })
    streakUpdated = true
  } catch {
    // Streak update is non-blocking
  }

  // Check for new achievements
  let newAchievements: Awaited<ReturnType<typeof checkAchievements>> = []
  try {
    newAchievements = await checkAchievements(supabase, user.id)
  } catch {
    // Achievement check is non-blocking
  }

  return NextResponse.json({
    userMovie,
    streakUpdated,
    newAchievements,
  })
}
