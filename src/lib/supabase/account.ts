import type { SupabaseClient, User } from "@supabase/supabase-js"
import { isDemoUser } from "@/lib/demo"
import { createClient } from "./server"

/** The person signed in, or null: everyone else keeps their films in their own browser. */
export async function getAccount(): Promise<{ readonly supabase: SupabaseClient; readonly account: User | null }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return { supabase, account: isDemoUser(user) ? null : user }
}
