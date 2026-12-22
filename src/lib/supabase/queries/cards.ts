import type { SupabaseClient } from "@supabase/supabase-js"
import type { Card, Rarity } from "@/types"
import { DEMO_USER_ID, shiftDemoCard } from "@/lib/demo"

export interface CardFilters {
  readonly rarity?: Rarity
  readonly movieId?: string
}

export async function getCardsByUser(
  supabase: SupabaseClient,
  userId: string,
  filters?: CardFilters
): Promise<Card[]> {
  let query = supabase
    .from("cards")
    .select("*")
    .eq("user_id", userId)

  if (filters?.rarity) {
    query = query.eq("rarity", filters.rarity)
  }
  if (filters?.movieId) {
    query = query.eq("movie_id", filters.movieId)
  }

  const { data, error } = await query.order("created_at", { ascending: false })
  if (error) throw error
  const cards = (data ?? []) as Card[]
  if (userId !== DEMO_USER_ID || cards.length === 0) return cards

  // Visitor: same date shift as the films, from the day the account was filled.
  const { data: seeded } = await supabase
    .from("user_movies")
    .select("created_at")
    .eq("user_id", userId)
    .limit(1)
    .single()
  return seeded ? cards.map((card) => shiftDemoCard(card, seeded.created_at)) : cards
}

export async function getCardById(
  supabase: SupabaseClient,
  id: string
): Promise<Card | null> {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("id", id)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Card) ?? null
}

export async function createCard(
  supabase: SupabaseClient,
  card: {
    readonly user_id: string
    readonly movie_id: string
    readonly seed: number
    readonly serial_number: number
    readonly rarity: Rarity
    readonly traits: Record<string, unknown>
    readonly image_url?: string
  }
): Promise<Card> {
  const { data, error } = await supabase
    .from("cards")
    .insert(card)
    .select("*")
    .single()

  if (error) throw error
  return data as Card
}

export async function getNextSerialNumber(
  supabase: SupabaseClient
): Promise<number> {
  const { data, error } = await supabase
    .from("cards")
    .select("serial_number")
    .order("serial_number", { ascending: false })
    .limit(1)

  if (error) throw error

  if (!data || data.length === 0) return 1
  return data[0].serial_number + 1
}

export async function countCardsByRarity(
  supabase: SupabaseClient,
  userId: string
): Promise<Record<Rarity, number>> {
  const { data, error } = await supabase
    .from("cards")
    .select("rarity")
    .eq("user_id", userId)

  if (error) throw error

  const counts: Record<string, number> = {
    common: 0,
    uncommon: 0,
    rare: 0,
    epic: 0,
    legendary: 0,
  }

  for (const row of data ?? []) {
    if (row.rarity in counts) {
      counts[row.rarity] += 1
    }
  }

  return counts as Record<Rarity, number>
}

export async function getUserCardForMovie(
  supabase: SupabaseClient,
  userId: string,
  movieId: string
): Promise<Card | null> {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("user_id", userId)
    .eq("movie_id", movieId)
    .single()

  if (error && error.code !== "PGRST116") throw error
  return (data as Card) ?? null
}

export async function countUserCards(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("cards")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)

  if (error) throw error
  return count ?? 0
}
