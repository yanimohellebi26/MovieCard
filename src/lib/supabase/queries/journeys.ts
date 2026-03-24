import type { SupabaseClient } from "@supabase/supabase-js"
import type { Journey, JourneyStep } from "@/types"

export async function getJourneys(
  supabase: SupabaseClient
): Promise<Journey[]> {
  const { data, error } = await supabase
    .from("journeys")
    .select("*")
    .order("difficulty", { ascending: true })

  if (error) throw error
  return (data ?? []) as Journey[]
}

export async function getJourneyBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<Journey | null> {
  const { data, error } = await supabase
    .from("journeys")
    .select("*")
    .eq("slug", slug)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Journey) ?? null
}

export async function getJourneySteps(
  supabase: SupabaseClient,
  journeyId: string
): Promise<JourneyStep[]> {
  const { data, error } = await supabase
    .from("journey_steps")
    .select("*")
    .eq("journey_id", journeyId)
    .order("step_order", { ascending: true })

  if (error) throw error
  return (data ?? []) as JourneyStep[]
}

export async function getUserJourney(
  supabase: SupabaseClient,
  userId: string,
  journeyId: string
) {
  const { data, error } = await supabase
    .from("user_journeys")
    .select("*")
    .eq("user_id", userId)
    .eq("journey_id", journeyId)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return data ?? null
}

export async function getUserJourneys(
  supabase: SupabaseClient,
  userId: string
) {
  const { data, error } = await supabase
    .from("user_journeys")
    .select("*")
    .eq("user_id", userId)

  if (error) throw error
  return data ?? []
}
