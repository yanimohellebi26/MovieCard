import type { SupabaseClient } from "@supabase/supabase-js"
import type { Streak } from "@/types"
import { refreshStreak } from "@/lib/streaks/calculator"
import { getUserMovies } from "./user-movies"

/** Streak to display: current values recomputed from the watch dates, records kept. */
export async function getCurrentStreak(
  supabase: SupabaseClient,
  userId: string
): Promise<Streak | null> {
  const [stored, watched] = await Promise.all([
    getStreak(supabase, userId),
    getUserMovies(supabase, userId, "watched"),
  ])
  if (!stored) return null
  return refreshStreak(
    stored,
    watched.flatMap((um) => (um.watched_at ? [new Date(um.watched_at)] : []))
  )
}

/** Row as stored: its current values are only right just after a review. */
export async function getStreak(
  supabase: SupabaseClient,
  userId: string
): Promise<Streak | null> {
  const { data, error } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", userId)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Streak) ?? null
}

export async function updateStreak(
  supabase: SupabaseClient,
  userId: string,
  updates: {
    readonly current_weekly?: number
    readonly best_weekly?: number
    readonly current_monthly?: number
    readonly best_monthly?: number
    readonly last_watched_at?: string
  }
): Promise<Streak> {
  const { data, error } = await supabase
    .from("streaks")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .select("*")
    .single()

  if (error) throw error
  return data as Streak
}

export async function ensureStreak(
  supabase: SupabaseClient,
  userId: string
): Promise<Streak> {
  const existing = await getStreak(supabase, userId)
  if (existing) return existing

  const { data, error } = await supabase
    .from("streaks")
    .insert({ user_id: userId })
    .select("*")
    .single()

  if (error) throw error
  return data as Streak
}
