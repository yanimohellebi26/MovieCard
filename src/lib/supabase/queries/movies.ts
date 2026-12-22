import type { SupabaseClient } from "@supabase/supabase-js"
import type { Movie } from "@/types"

export interface MovieFilters {
  readonly genre?: string
  readonly country?: string
  readonly maxRuntime?: number
  readonly decade?: string
  readonly search?: string
}

export async function getMovies(
  supabase: SupabaseClient,
  filters?: MovieFilters,
  page = 1,
  pageSize = 20
): Promise<{ data: Movie[]; count: number }> {
  let query = supabase
    .from("movies")
    .select("*", { count: "exact" })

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
  if (filters?.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,original_title.ilike.%${filters.search}%,director.ilike.%${filters.search}%`
    )
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, count, error } = await query
    .order("year", { ascending: false })
    .range(from, to)

  if (error) throw error
  return { data: (data ?? []) as Movie[], count: count ?? 0 }
}

export async function countMovies(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from("movies")
    .select("id", { count: "exact", head: true })

  if (error) throw error
  return count ?? 0
}

export async function getMovieById(
  supabase: SupabaseClient,
  id: string
): Promise<Movie | null> {
  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .eq("id", id)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Movie) ?? null
}

export async function getMoviesByIds(
  supabase: SupabaseClient,
  ids: readonly string[]
): Promise<Movie[]> {
  if (ids.length === 0) return []

  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .in("id", [...ids])

  if (error) throw error
  return (data ?? []) as Movie[]
}

export async function getRandomUnwatchedMovie(
  supabase: SupabaseClient,
  userId: string,
  filters?: MovieFilters,
  excludeIds: readonly string[] = []
): Promise<Movie | null> {
  // Get IDs of movies the user has already watched
  const { data: watchedRows } = await supabase
    .from("user_movies")
    .select("movie_id")
    .eq("user_id", userId)
    .eq("status", "watched")

  const watchedIds = (watchedRows ?? []).map((r) => r.movie_id)
  const allExcluded = [...watchedIds, ...excludeIds]

  let query = supabase.from("movies").select("*")

  if (allExcluded.length > 0) {
    query = query.not("id", "in", `(${allExcluded.join(",")})`)
  }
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

  const { data, error } = await query
  if (error) throw error

  const candidates = (data ?? []) as Movie[]
  if (candidates.length === 0) return null

  const index = Math.floor(Math.random() * candidates.length)
  return candidates[index]
}

export async function searchMovies(
  supabase: SupabaseClient,
  searchQuery: string,
  limit = 10
): Promise<Movie[]> {
  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .or(
      `title.ilike.%${searchQuery}%,original_title.ilike.%${searchQuery}%,director.ilike.%${searchQuery}%`
    )
    .limit(limit)

  if (error) throw error
  return (data ?? []) as Movie[]
}

export async function getAllGenres(
  supabase: SupabaseClient
): Promise<string[]> {
  const { data, error } = await supabase
    .from("movies")
    .select("genre")

  if (error) throw error

  const genreSet = new Set<string>()
  for (const row of data ?? []) {
    for (const g of row.genre ?? []) {
      genreSet.add(g)
    }
  }
  return [...genreSet].sort()
}

export async function getAllCountries(
  supabase: SupabaseClient
): Promise<string[]> {
  const { data, error } = await supabase
    .from("movies")
    .select("country")

  if (error) throw error

  const countrySet = new Set<string>()
  for (const row of data ?? []) {
    for (const c of row.country ?? []) {
      countrySet.add(c)
    }
  }
  return [...countrySet].sort()
}
