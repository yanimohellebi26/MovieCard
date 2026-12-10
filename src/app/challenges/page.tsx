import { createClient } from "@/lib/supabase/server"
import { getActiveChallenges, getPastChallenges, getUserChallenges } from "@/lib/supabase/queries/challenges"
import { getMoviesByIds } from "@/lib/supabase/queries/movies"
import { ChallengesClient } from "./challenges-client"

export const metadata = {
  title: "Defis — MovieCard",
  description: "Relevez les defis cinematographiques hebdomadaires.",
}

export default async function ChallengesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const activeChallenges = await getActiveChallenges(supabase).catch(() => [])
  const pastChallenges = await getPastChallenges(supabase).catch(() => [])

  // Collect all movie IDs from challenges
  const allMovieIds = new Set<string>()
  for (const c of [...activeChallenges, ...pastChallenges]) {
    for (const id of c.movie_ids) allMovieIds.add(id)
  }

  const movies = allMovieIds.size > 0
    ? await getMoviesByIds(supabase, [...allMovieIds])
    : []
  const movieMap = Object.fromEntries(movies.map((m) => [m.id, m]))

  // Get user progress if logged in
  const userChallenges = user
    ? await getUserChallenges(supabase, user.id).catch(() => [])
    : []
  const userProgressMap = Object.fromEntries(
    userChallenges.map((uc) => [uc.challenge_id, uc])
  )

  // Get user's watched movie IDs for auto-progress detection
  let watchedMovieIds: readonly string[] = []
  if (user) {
    const { data } = await supabase
      .from("user_movies")
      .select("movie_id")
      .eq("user_id", user.id)
      .eq("status", "watched")
    watchedMovieIds = (data ?? []).map((r) => r.movie_id)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
        Defis cinema
      </h1>
      <p className="text-[var(--muted)] mb-8">
        Relevez les defis hebdomadaires pour explorer de nouveaux horizons cinematographiques.
      </p>

      <ChallengesClient
        activeChallenges={activeChallenges}
        pastChallenges={pastChallenges}
        movieMap={movieMap}
        userProgressMap={userProgressMap}
        watchedMovieIds={watchedMovieIds}
        isLoggedIn={!!user}
      />
    </div>
  )
}
