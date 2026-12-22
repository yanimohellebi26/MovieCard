import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { demoReadOnlyResponse, isDemoUser } from "@/lib/demo"
import { updateUserMovie, createUserMovie, getUserMovies } from "@/lib/supabase/queries/user-movies"
import { ensureStreak, updateStreak } from "@/lib/supabase/queries/streaks"
import { calculateStreak } from "@/lib/streaks/calculator"
import { checkAchievements } from "@/lib/achievements/checker"

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (isDemoUser(user)) {
    return demoReadOnlyResponse()
  }

  const body = await request.json()
  const { movieId, rating, comment } = body as {
    movieId: string
    rating: number
    comment?: string
  }

  if (!movieId || !rating || rating < 1 || rating > 10) {
    return NextResponse.json(
      { error: "movieId et rating (1-10) requis" },
      { status: 400 }
    )
  }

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
      rating,
      comment,
    })
  } else {
    userMovie = await createUserMovie(supabase, user.id, movieId, "watched")
    userMovie = await updateUserMovie(supabase, user.id, movieId, {
      rating,
      comment,
    })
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
