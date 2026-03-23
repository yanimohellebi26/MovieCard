import type { SupabaseClient } from "@supabase/supabase-js"
import type { UserProfile } from "@/types"

export async function getProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", userId)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as UserProfile) ?? null
}

export async function updateProfile(
  supabase: SupabaseClient,
  userId: string,
  updates: {
    readonly display_name?: string
    readonly avatar_url?: string
  }
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from("user_profiles")
    .update(updates)
    .eq("user_id", userId)
    .select("*")
    .single()

  if (error) throw error
  return data as UserProfile
}

export async function ensureProfile(
  supabase: SupabaseClient,
  userId: string,
  displayName?: string
): Promise<UserProfile> {
  const existing = await getProfile(supabase, userId)
  if (existing) return existing

  const { data, error } = await supabase
    .from("user_profiles")
    .insert({
      user_id: userId,
      display_name: displayName ?? null,
    })
    .select("*")
    .single()

  if (error) throw error
  return data as UserProfile
}
