import type { SupabaseClient } from "@supabase/supabase-js"
import { getCardsByUser } from "@/lib/supabase/queries/cards"
import { getUserMovies } from "@/lib/supabase/queries/user-movies"
import type { Journal } from "./journal"

/** The rows of an account, in the shape shared with the visitors' journal. */
export async function accountJournal(supabase: SupabaseClient, userId: string): Promise<Journal> {
  const [films, cards] = await Promise.all([getUserMovies(supabase, userId), getCardsByUser(supabase, userId)])
  const cardOf = new Map(cards.map((c) => [c.movie_id, c]))
  return films.flatMap((um) => {
    const card = cardOf.get(um.movie_id)
    if (um.status === "suggested") return []
    return [{
      filmId: um.movie_id,
      status: um.status,
      watchedAt: um.watched_at,
      rating: um.rating,
      comment: um.comment,
      card: card
        ? { seed: card.seed, rarity: card.rarity, serial: card.serial_number, createdAt: card.created_at }
        : null,
    }]
  })
}
