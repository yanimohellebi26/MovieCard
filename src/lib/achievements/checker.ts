import type { SupabaseClient } from "@supabase/supabase-js"
import { getCatalogue, getFilmSets } from "@/lib/catalogue"
import { accountJournal } from "@/lib/journal/account"
import { getAchievements, unlockAchievement } from "@/lib/supabase/queries/achievements"
import type { Achievement } from "@/types"
import { BADGES, type UserStats } from "./definitions"
import { statsOf } from "./stats"

async function accountStats(supabase: SupabaseClient, userId: string): Promise<UserStats> {
  const [journal, films, sets, streak] = await Promise.all([
    accountJournal(supabase, userId),
    getCatalogue(),
    getFilmSets(),
    supabase.from("streaks").select("best_weekly").eq("user_id", userId).maybeSingle(),
  ])
  return statsOf(journal, films, sets, streak.data?.best_weekly ?? 0)
}

/** Unlocks the badges an account has just earned, and returns them. */
export async function checkAchievements(supabase: SupabaseClient, userId: string): Promise<Achievement[]> {
  const [stats, existing] = await Promise.all([accountStats(supabase, userId), getAchievements(supabase, userId)])
  const unlocked = new Set(existing.map((a) => a.badge_key))
  const earned: Achievement[] = []
  for (const badge of BADGES) {
    if (unlocked.has(badge.key) || !badge.check(stats)) continue
    earned.push(await unlockAchievement(supabase, userId, badge.key, badge.name, badge.description))
  }
  return earned
}
