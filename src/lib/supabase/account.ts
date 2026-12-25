import { cache } from "react"
import type { SupabaseClient, User } from "@supabase/supabase-js"
import { isDemoUser } from "@/lib/demo"
import { createClient } from "./server"

interface Visit {
  readonly supabase: SupabaseClient
  readonly account: User | null
}

/**
 * The person signed in, or null: everyone else keeps their films in their own browser.
 * Asked once per page, however many parts of it need to know.
 */
export const getAccount = cache(async (): Promise<Visit> => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return { supabase, account: isDemoUser(user) ? null : user }
})

/** For the frame of every page, which must show even when the database is not configured. */
export const isSignedIn = (): Promise<boolean> =>
  getAccount().then(({ account }) => account !== null, () => false)
