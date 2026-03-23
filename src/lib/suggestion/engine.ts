import type { SupabaseClient } from "@supabase/supabase-js"
import type { Movie, MovieStatus } from "@/types"
import type { MovieFilters } from "@/lib/supabase/queries/movies"
import { WEIGHTS } from "./weights"

interface UserHistory {
  readonly watchedGenres: ReadonlySet<string>
  readonly watchedCountries: ReadonlySet<string>
  readonly watchedDirectors: ReadonlySet<string>
  readonly decadeCounts: ReadonlyMap<number, number>
  readonly recentGenres: readonly string[]
  readonly recentCountries: readonly string[]
}

async function buildUserHistory(
  supabase: SupabaseClient,
  userId: string
): Promise<UserHistory> {
  // Get all watched movies with their details
  const { data: userMovies } = await supabase
    .from("user_movies")
    .select("movie_id, watched_at")
    .eq("user_id", userId)
    .eq("status", "watched" satisfies MovieStatus)
    .order("watched_at", { ascending: false })

  if (!userMovies || userMovies.length === 0) {
    return {
      watchedGenres: new Set(),
      watchedCountries: new Set(),
      watchedDirectors: new Set(),
      decadeCounts: new Map(),
      recentGenres: [],
      recentCountries: [],
    }
  }

  const movieIds = userMovies.map((um) => um.movie_id)
  const { data: movies } = await supabase
    .from("movies")
    .select("id, genre, country, director, year")
    .in("id", movieIds)

  if (!movies) {
    return {
      watchedGenres: new Set(),
      watchedCountries: new Set(),
      watchedDirectors: new Set(),
      decadeCounts: new Map(),
      recentGenres: [],
      recentCountries: [],
    }
  }

  // Index movies by ID for ordering
  const movieMap = new Map(movies.map((m) => [m.id, m]))

  const watchedGenres = new Set<string>()
  const watchedCountries = new Set<string>()
  const watchedDirectors = new Set<string>()
  const decadeCounts = new Map<number, number>()
  const recentGenres: string[] = []
  const recentCountries: string[] = []

  // Process in order of most recent first (userMovies is already sorted)
  for (let i = 0; i < userMovies.length; i++) {
    const movie = movieMap.get(userMovies[i].movie_id)
    if (!movie) continue

    for (const g of movie.genre ?? []) {
      watchedGenres.add(g)
      if (i < WEIGHTS.recentGenreWindow) recentGenres.push(g)
    }
    for (const c of movie.country ?? []) {
      watchedCountries.add(c)
      if (i < WEIGHTS.recentCountryWindow) recentCountries.push(c)
    }
    watchedDirectors.add(movie.director)

    const decade = Math.floor(movie.year / 10) * 10
    decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1)
  }

  return {
    watchedGenres,
    watchedCountries,
    watchedDirectors,
    decadeCounts,
    recentGenres,
    recentCountries,
  }
}

function scoreMovie(movie: Movie, history: UserHistory): number {
  let score = 0

  // Bonus for new genres
  for (const genre of movie.genre) {
    if (!history.watchedGenres.has(genre)) {
      score += WEIGHTS.newGenre
    }
  }

  // Bonus for new countries
  for (const country of movie.country) {
    if (!history.watchedCountries.has(country)) {
      score += WEIGHTS.newCountry
    }
  }

  // Bonus for new director
  if (!history.watchedDirectors.has(movie.director)) {
    score += WEIGHTS.newDirector
  }

  // Bonus for underrepresented decade
  const decade = Math.floor(movie.year / 10) * 10
  const decadeCount = history.decadeCounts.get(decade) ?? 0
  if (decadeCount === 0) {
    score += WEIGHTS.underrepresentedDecade
  }

  // Penalty for recent same genre
  for (const genre of movie.genre) {
    if (history.recentGenres.includes(genre)) {
      score += WEIGHTS.recentGenrePenalty
    }
  }

  // Penalty for recent same country
  for (const country of movie.country) {
    if (history.recentCountries.includes(country)) {
      score += WEIGHTS.recentCountryPenalty
    }
  }

  // Random variety bonus
  score += Math.random() * WEIGHTS.randomBonus

  return score
}

function weightedRandomPick(candidates: { movie: Movie; score: number }[]): Movie {
  // Shift scores so minimum is 1
  const minScore = Math.min(...candidates.map((c) => c.score))
  const shift = minScore < 1 ? 1 - minScore : 0

  const totalWeight = candidates.reduce((sum, c) => sum + c.score + shift, 0)
  let random = Math.random() * totalWeight

  for (const candidate of candidates) {
    random -= candidate.score + shift
    if (random <= 0) return candidate.movie
  }

  // Fallback to last
  return candidates[candidates.length - 1].movie
}

export async function suggestMovie(
  supabase: SupabaseClient,
  userId: string,
  filters?: MovieFilters,
  excludeIds: readonly string[] = []
): Promise<Movie | null> {
  // 1. Get all non-watched movies
  const { data: allUserMovies } = await supabase
    .from("user_movies")
    .select("movie_id")
    .eq("user_id", userId)

  const userMovieIds = new Set((allUserMovies ?? []).map((um) => um.movie_id))

  // 2. Get candidate movies with filters
  let query = supabase.from("movies").select("*")

  if (filters?.genre) {
    query = query.contains("genre", [filters.genre])
  }
  if (filters?.country) {
    query = query.contains("country", [filters.country])
  }
  if (filters?.maxRuntime) {
    query = query.lte("runtime", filters.maxRuntime)
  }
  if (filters?.decade) {
    const startYear = parseInt(filters.decade, 10)
    query = query.gte("year", startYear).lt("year", startYear + 10)
  }

  const { data: allMovies, error } = await query
  if (error) throw error
  if (!allMovies || allMovies.length === 0) return null

  // 3. Filter out watched and excluded movies
  const excludeSet = new Set(excludeIds)
  const candidates = (allMovies as Movie[]).filter(
    (m) => !userMovieIds.has(m.id) && !excludeSet.has(m.id)
  )

  if (candidates.length === 0) {
    // Fallback: pick any movie not in excludeIds
    const fallback = (allMovies as Movie[]).filter((m) => !excludeSet.has(m.id))
    if (fallback.length === 0) return null
    return fallback[Math.floor(Math.random() * fallback.length)]
  }

  // 4. Build user history and score candidates
  const history = await buildUserHistory(supabase, userId)
  const scored = candidates.map((movie) => ({
    movie,
    score: scoreMovie(movie, history),
  }))

  // 5. Weighted random selection
  return weightedRandomPick(scored)
}
