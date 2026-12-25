import type { SupabaseClient } from "@supabase/supabase-js"
import type { UserMovie, MovieStatus } from "@/types"

export async function getUserMovie(
  supabase: SupabaseClient,
  userId: string,
  movieId: string
): Promise<UserMovie | null> {
  const { data, error } = await supabase
    .from("user_movies")
    .select("*")
    .eq("user_id", userId)
    .eq("movie_id", movieId)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as UserMovie) ?? null
}

export async function getUserMovies(
  supabase: SupabaseClient,
  userId: string,
  status?: MovieStatus
): Promise<UserMovie[]> {
  let query = supabase
    .from("user_movies")
    .select("*")
    .eq("user_id", userId)

  if (status) {
    query = query.eq("status", status)
  }

  const { data, error } = await query.order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []) as UserMovie[]
}

export async function createUserMovie(
  supabase: SupabaseClient,
  userId: string,
  movieId: string,
  status: MovieStatus = "suggested"
): Promise<UserMovie> {
  const { data, error } = await supabase
    .from("user_movies")
    .upsert(
      {
        user_id: userId,
        movie_id: movieId,
        status,
        ...(status === "watched" ? { watched_at: new Date().toISOString() } : {}),
      },
      { onConflict: "user_id,movie_id" }
    )
    .select("*")
    .single()

  if (error) throw error
  return data as UserMovie
}

export async function updateUserMovie(
  supabase: SupabaseClient,
  userId: string,
  movieId: string,
  updates: {
    readonly status?: MovieStatus
    readonly rating?: number
    readonly comment?: string
  }
): Promise<UserMovie> {
  const payload: Record<string, unknown> = { ...updates }

  if (updates.status === "watched") {
    payload.watched_at = new Date().toISOString()
  }

  const { data, error } = await supabase
    .from("user_movies")
    .update(payload)
    .eq("user_id", userId)
    .eq("movie_id", movieId)
    .select("*")
    .single()

  if (error) throw error
  return data as UserMovie
}

export async function countUserMovies(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("user_movies")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "watched")

  if (error) throw error
  return count ?? 0
}

export async function getRecentlyWatchedMovieIds(
  supabase: SupabaseClient,
  userId: string,
  limit = 5
): Promise<string[]> {
  const { data, error } = await supabase
    .from("user_movies")
    .select("movie_id")
    .eq("user_id", userId)
    .eq("status", "watched")
    .order("watched_at", { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data ?? []).map((r) => r.movie_id)
}
