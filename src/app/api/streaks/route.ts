import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getCurrentStreak } from "@/lib/supabase/queries/streaks"
import { countUserMovies } from "@/lib/supabase/queries/user-movies"

export async function GET() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const [streak, totalWatched] = await Promise.all([
    getCurrentStreak(supabase, user.id),
    countUserMovies(supabase, user.id),
  ])

  return NextResponse.json({
    streak,
    stats: { totalWatched },
  })
}
