import type { User } from "@supabase/supabase-js"
import type { Card, UserMovie } from "@/types"

/**
 * Visitor mode: a demo account, pre-filled with a collection, that anyone can open
 * from the login page. The database refuses its writes (restrictive RLS policies in
 * supabase/migration-visitor.sql); the API routes below answer with a clear message.
 */
export const DEMO_USER_ID = "0d3e0000-0000-4000-8000-00000000d3e0"
export const DEMO_EMAIL = "visiteur@moviecard.example"
export const DEMO_READ_ONLY_MESSAGE =
  "Mode visiteur : ce compte de démonstration est en lecture seule. Créez un compte pour enregistrer vos films."

export function isDemoUser(user: Pick<User, "id"> | null | undefined): boolean {
  return user?.id === DEMO_USER_ID
}

const shift = (date: string | null, offsetMs: number) =>
  date === null ? null : new Date(Date.parse(date) + offsetMs).toISOString()

/**
 * The visitor's films were inserted once, with dates relative to that day (created_at).
 * Moving them forward by the time elapsed since keeps the demo as it was on day one,
 * live weekly streak included, without writing to the database. Other users: unchanged.
 */
export function shiftDemoUserMovie(row: UserMovie, now: Date = new Date()): UserMovie {
  if (row.user_id !== DEMO_USER_ID) return row
  const offset = now.getTime() - Date.parse(row.created_at)
  return {
    ...row,
    suggested_at: shift(row.suggested_at, offset) ?? row.suggested_at,
    watched_at: shift(row.watched_at, offset),
  }
}

/** Same shift for a visitor card, whose created_at is the day the film was watched. */
export function shiftDemoCard(card: Card, seededAt: string, now: Date = new Date()): Card {
  if (card.user_id !== DEMO_USER_ID) return card
  return { ...card, created_at: shift(card.created_at, now.getTime() - Date.parse(seededAt)) ?? card.created_at }
}

export function demoReadOnlyResponse(): Response {
  return new Response(JSON.stringify({ error: DEMO_READ_ONLY_MESSAGE, visitor: true }), {
    status: 403,
    headers: { "Content-Type": "application/json" },
  })
}
