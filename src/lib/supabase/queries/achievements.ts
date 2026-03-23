import type { SupabaseClient } from "@supabase/supabase-js"
import type { Achievement } from "@/types"

export async function getAchievements(
  supabase: SupabaseClient,
  userId: string
): Promise<Achievement[]> {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .eq("user_id", userId)
    .order("unlocked_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as Achievement[]
}

export async function unlockAchievement(
  supabase: SupabaseClient,
  userId: string,
  badgeKey: string,
  badgeName: string,
  description: string
): Promise<Achievement> {
  const { data, error } = await supabase
    .from("achievements")
    .upsert(
      {
        user_id: userId,
        badge_key: badgeKey,
        badge_name: badgeName,
        description,
      },
      { onConflict: "user_id,badge_key" }
    )
    .select("*")
    .single()

  if (error) throw error
  return data as Achievement
}

export async function hasAchievement(
  supabase: SupabaseClient,
  userId: string,
  badgeKey: string
): Promise<boolean> {
  const { count, error } = await supabase
    .from("achievements")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("badge_key", badgeKey)

  if (error) throw error
  return (count ?? 0) > 0
}

export async function countAchievements(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("achievements")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)

  if (error) throw error
  return count ?? 0
}
