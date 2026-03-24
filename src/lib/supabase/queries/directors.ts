import type { SupabaseClient } from "@supabase/supabase-js"
import type { Director } from "@/types"

export async function getDirectors(
  supabase: SupabaseClient
): Promise<Director[]> {
  const { data, error } = await supabase
    .from("directors")
    .select("*")
    .order("name", { ascending: true })

  if (error) throw error
  return (data ?? []) as Director[]
}

export async function getDirectorBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<Director | null> {
  const { data, error } = await supabase
    .from("directors")
    .select("*")
    .eq("slug", slug)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Director) ?? null
}
