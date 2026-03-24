import type { SupabaseClient } from "@supabase/supabase-js"
import type { Movement } from "@/types"

export async function getMovements(
  supabase: SupabaseClient
): Promise<Movement[]> {
  const { data, error } = await supabase
    .from("movements")
    .select("*")
    .order("period", { ascending: true })

  if (error) throw error
  return (data ?? []) as Movement[]
}

export async function getMovementBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<Movement | null> {
  const { data, error } = await supabase
    .from("movements")
    .select("*")
    .eq("slug", slug)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Movement) ?? null
}
