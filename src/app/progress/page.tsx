import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getCurrentStreak } from "@/lib/supabase/queries/streaks"
import { getUserMovies, countUserMoviesByGenre, countUserMoviesByCountry, getTotalWatchedRuntime } from "@/lib/supabase/queries/user-movies"
import { getAchievements } from "@/lib/supabase/queries/achievements"
import { countUserCards } from "@/lib/supabase/queries/cards"
import { countMovies } from "@/lib/supabase/queries/movies"
import { calculateCinephileScore } from "@/lib/score/calculator"
import { collectionPercent } from "@/lib/score/collection"
import { StatsGrid } from "@/components/progress/stats-grid"
import { StreakDisplay } from "@/components/progress/streak-display"
import { GenreRadar } from "@/components/progress/genre-radar"
import { CountryChart } from "@/components/progress/country-chart"
import { BadgeGallery } from "@/components/progress/badge-gallery"
import { CinephileScoreDisplay } from "@/components/progress/cinephile-score"

export default async function ProgressPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?redirect=/progress")

  const [streak, userMovies, genreCounts, countryCounts, achievements, totalCards, totalRuntime, cinephileScore, catalogueSize] =
    await Promise.all([
      getCurrentStreak(supabase, user.id),
      getUserMovies(supabase, user.id, "watched"),
      countUserMoviesByGenre(supabase, user.id),
      countUserMoviesByCountry(supabase, user.id),
      getAchievements(supabase, user.id),
      countUserCards(supabase, user.id),
      getTotalWatchedRuntime(supabase, user.id),
      calculateCinephileScore(supabase, user.id),
      countMovies(supabase),
    ])

  const totalWatched = userMovies.length
  const ratings = userMovies.filter((um) => um.rating).map((um) => um.rating!)
  const avgRating = ratings.length > 0
    ? ratings.reduce((s, r) => s + r, 0) / ratings.length
    : 0

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          Ma progression
        </h1>
        <Link
          href="/recap"
          className="px-4 py-2 text-sm font-medium rounded-lg border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/40 transition-colors"
        >
          Mon année cinéma
        </Link>
      </div>

      {/* Cinephile score */}
      <CinephileScoreDisplay score={cinephileScore} />

      {/* Stats grid */}
      <StatsGrid
        totalWatched={totalWatched}
        totalHours={Math.round(totalRuntime / 60)}
        avgRating={avgRating}
        collectionPercent={collectionPercent(totalCards, catalogueSize)}
      />

      {/* Streak */}
      {streak && <StreakDisplay streak={streak} />}

      {/* Charts */}
      {totalWatched > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4">
            <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Genres
            </h2>
            <GenreRadar data={genreCounts} />
          </div>

          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4">
            <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Pays
            </h2>
            <CountryChart data={countryCounts} />
          </div>
        </div>
      )}

      {/* Badges */}
      <BadgeGallery achievements={achievements} />

      {/* Empty state */}
      {totalWatched === 0 && (
        <div className="text-center py-12 text-[var(--muted)]">
          <p className="text-lg">Aucun film vu pour l&apos;instant</p>
          <p className="text-sm mt-1">
            Tirez un film au sort depuis l&apos;accueil pour commencer.
          </p>
        </div>
      )}
    </div>
  )
}
