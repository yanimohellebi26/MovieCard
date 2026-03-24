import type { SupabaseClient } from "@supabase/supabase-js"
import type { FilmConnection } from "@/types"

export async function getConnectionsForMovie(
  supabase: SupabaseClient,
  movieId: string
): Promise<FilmConnection[]> {
  const { data, error } = await supabase
    .from("film_connections")
    .select("*")
    .or(`source_movie_id.eq.${movieId},target_movie_id.eq.${movieId}`)

  if (error) throw error
  return (data ?? []) as FilmConnection[]
}
