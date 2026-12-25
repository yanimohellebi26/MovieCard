import type { User } from "@supabase/supabase-js"

/**
 * Until December 2026, "Explorer en visiteur" opened a shared, read-only account. The example
 * collection is now a page of its own (/example) and visitors need no session. A browser may
 * still hold the old one: it is treated as "no account" everywhere.
 */
export const DEMO_USER_ID = "0d3e0000-0000-4000-8000-00000000d3e0"

export function isDemoUser(user: Pick<User, "id"> | null | undefined): boolean {
  return user?.id === DEMO_USER_ID
}
