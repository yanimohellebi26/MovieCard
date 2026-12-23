import type { SupabaseClient } from "@supabase/supabase-js"
import type { Challenge, UserChallenge } from "@/types"
import { withAccents } from "@/lib/accents"

const accentedChallenge = (challenge: Challenge): Challenge => ({
  ...challenge,
  title_fr: withAccents(challenge.title_fr),
  description: withAccents(challenge.description),
})

export async function getActiveChallenges(
  supabase: SupabaseClient
): Promise<Challenge[]> {
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from("challenges")
    .select("*")
    .lte("starts_at", now)
    .gte("ends_at", now)
    .order("starts_at", { ascending: false })

  if (error) throw error
  return ((data ?? []) as Challenge[]).map(accentedChallenge)
}

export async function getPastChallenges(
  supabase: SupabaseClient,
  limit = 20
): Promise<Challenge[]> {
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from("challenges")
    .select("*")
    .lt("ends_at", now)
    .order("ends_at", { ascending: false })
    .limit(limit)

  if (error) throw error
  return ((data ?? []) as Challenge[]).map(accentedChallenge)
}

export async function getUpcomingChallenges(
  supabase: SupabaseClient
): Promise<Challenge[]> {
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from("challenges")
    .select("*")
    .gt("starts_at", now)
    .order("starts_at", { ascending: true })

  if (error) throw error
  return ((data ?? []) as Challenge[]).map(accentedChallenge)
}

export async function getUserChallenges(
  supabase: SupabaseClient,
  userId: string
): Promise<UserChallenge[]> {
  const { data, error } = await supabase
    .from("user_challenges")
    .select("*")
    .eq("user_id", userId)

  if (error) throw error
  return (data ?? []) as UserChallenge[]
}

export async function getUserChallenge(
  supabase: SupabaseClient,
  userId: string,
  challengeId: string
): Promise<UserChallenge | null> {
  const { data, error } = await supabase
    .from("user_challenges")
    .select("*")
    .eq("user_id", userId)
    .eq("challenge_id", challengeId)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as UserChallenge) ?? null
}

export async function joinChallenge(
  supabase: SupabaseClient,
  userId: string,
  challengeId: string
): Promise<UserChallenge> {
  const { data, error } = await supabase
    .from("user_challenges")
    .upsert(
      { user_id: userId, challenge_id: challengeId, completed_movie_ids: [] },
      { onConflict: "user_id,challenge_id" }
    )
    .select("*")
    .single()

  if (error) throw error
  return data as UserChallenge
}

export async function updateChallengeProgress(
  supabase: SupabaseClient,
  userId: string,
  challengeId: string,
  completedMovieIds: readonly string[]
): Promise<UserChallenge> {
  const { data, error } = await supabase
    .from("user_challenges")
    .update({
      completed_movie_ids: [...completedMovieIds],
      completed_at: null, // Will be set if all movies watched
    })
    .eq("user_id", userId)
    .eq("challenge_id", challengeId)
    .select("*")
    .single()

  if (error) throw error
  return data as UserChallenge
}
