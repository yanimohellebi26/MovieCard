import type { User } from "@supabase/supabase-js"

/**
 * Visitor mode: a demo account, pre-filled with a collection, that anyone can open
 * from the login page. The database refuses its writes (restrictive RLS policies in
 * supabase/migration-visitor.sql); the API routes below answer with a clear message.
 */
export const DEMO_USER_ID = "0d3e0000-0000-4000-8000-00000000d3e0"
export const DEMO_EMAIL = "visiteur@moviecard.example"
export const DEMO_READ_ONLY_MESSAGE =
  "Visitor mode: this demo account is read-only. Sign up to save your own films."

export function isDemoUser(user: Pick<User, "id"> | null | undefined): boolean {
  return user?.id === DEMO_USER_ID
}

export function demoReadOnlyResponse(): Response {
  return new Response(JSON.stringify({ error: DEMO_READ_ONLY_MESSAGE, visitor: true }), {
    status: 403,
    headers: { "Content-Type": "application/json" },
  })
}
