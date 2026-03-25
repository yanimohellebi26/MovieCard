import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getUserMovies } from "@/lib/supabase/queries/user-movies"
import { getMoviesByIds } from "@/lib/supabase/queries/movies"
import { countCardsByRarity } from "@/lib/supabase/queries/cards"
import { calculateCinephileScore } from "@/lib/score/calculator"
import { RecapClient } from "./recap-client"

export const metadata = {
  title: "Mon annee cinema — MovieCard",
  description: "Votre recapitulatif annuel cinema.",
}

export default async function RecapPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/login?redirect=/recap")

  const currentYear = new Date().getFullYear()

  // Fetch all watched movies for this year
  const watchedAll = await getUserMovies(supabase, user.id, "watched")
  const watchedThisYear = watchedAll.filter((um) => {
    if (!um.watched_at) return false
    return new Date(um.watched_at).getFullYear() === currentYear
  })

  const movieIds = watchedThisYear.map((um) => um.movie_id)
  const movies = movieIds.length > 0 ? await getMoviesByIds(supabase, movieIds) : []

  // Compute stats
  const countries = new Set<string>()
  const genres = new Set<string>()
  const directors = new Map<string, number>()
  const movements = new Set<string>()
  const decades = new Set<number>()
  let totalRuntime = 0
  const ratings = watchedThisYear.filter((um) => um.rating).map((um) => um.rating!)

  for (const m of movies) {
    for (const c of m.country ?? []) countries.add(c)
    for (const g of m.genre ?? []) genres.add(g)
    if (m.movement) movements.add(m.movement)
    if (m.year) decades.add(Math.floor(m.year / 10) * 10)
    if (m.runtime) totalRuntime += m.runtime
    if (m.director) {
      directors.set(m.director, (directors.get(m.director) ?? 0) + 1)
    }
  }

  // Find favorite director (most watched)
  let favoriteDirector = ""
  let maxCount = 0
  for (const [dir, count] of directors) {
    if (count > maxCount) {
      favoriteDirector = dir
      maxCount = count
    }
  }

  // Highest-rated film
  let bestFilm = ""
  let bestRating = 0
  for (const um of watchedThisYear) {
    if (um.rating && um.rating > bestRating) {
      bestRating = um.rating
      const movie = movies.find((m) => m.id === um.movie_id)
      if (movie) bestFilm = movie.title
    }
  }

  // Card stats
  const rarityCounts = await countCardsByRarity(supabase, user.id)

  // Cinephile score
  const score = await calculateCinephileScore(supabase, user.id)

  // Find month with most watched films
  const monthCounts = new Map<number, number>()
  for (const um of watchedThisYear) {
    if (um.watched_at) {
      const month = new Date(um.watched_at).getMonth()
      monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1)
    }
  }
  let busiestMonth = 0
  let busiestCount = 0
  for (const [month, count] of monthCounts) {
    if (count > busiestCount) {
      busiestMonth = month
      busiestCount = count
    }
  }

  const MONTH_NAMES = [
    "Janvier", "Fevrier", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Aout", "Septembre", "Octobre", "Novembre", "Decembre",
  ]

  return (
    <RecapClient
      year={currentYear}
      stats={{
        filmsWatched: watchedThisYear.length,
        totalHours: Math.round(totalRuntime / 60),
        uniqueCountries: countries.size,
        uniqueGenres: genres.size,
        uniqueMovements: movements.size,
        uniqueDecades: decades.size,
        favoriteDirector,
        favoriteDirectorCount: maxCount,
        bestFilm,
        bestRating,
        avgRating: ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
        totalCards: Object.values(rarityCounts).reduce((a, b) => a + b, 0),
        legendaryCards: rarityCounts.legendary,
        cinephileScore: score.total,
        cinephileTitle: score.titleFr,
        busiestMonth: MONTH_NAMES[busiestMonth],
        busiestMonthCount: busiestCount,
        monthCounts: MONTH_NAMES.map((name, i) => ({
          name,
          count: monthCounts.get(i) ?? 0,
        })),
      }}
    />
  )
}
