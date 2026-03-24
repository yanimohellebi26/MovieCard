import type { SupabaseClient } from "@supabase/supabase-js"
import type { DailyFact } from "@/types"

export async function getTodayFact(
  supabase: SupabaseClient
): Promise<DailyFact | null> {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()

  const { data, error } = await supabase
    .from("daily_facts")
    .select("*")
    .eq("month", month)
    .eq("day", day)
    .limit(1)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as DailyFact) ?? null
}

export async function getFactsByMonth(
  supabase: SupabaseClient,
  month: number
): Promise<DailyFact[]> {
  const { data, error } = await supabase
    .from("daily_facts")
    .select("*")
    .eq("month", month)
    .order("day", { ascending: true })

  if (error) throw error
  return (data ?? []) as DailyFact[]
}
