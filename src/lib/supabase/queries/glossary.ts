import type { SupabaseClient } from "@supabase/supabase-js"
import type { GlossaryTerm } from "@/types"

export async function getGlossaryTerms(
  supabase: SupabaseClient
): Promise<GlossaryTerm[]> {
  const { data, error } = await supabase
    .from("glossary")
    .select("*")
    .order("term", { ascending: true })

  if (error) throw error
  return (data ?? []) as GlossaryTerm[]
}
