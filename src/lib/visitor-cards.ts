import type { Card } from "@/types"
import type { CatalogueFilm } from "@/lib/catalogue"
import { generateCardTraits } from "@/lib/card-engine/generator"
import { DEMO_USER_ID } from "@/lib/demo"

/**
 * The visitor account is read-only: a card won while visiting is printed by the same engine,
 * kept in this browser only, and shown with the others in the collection.
 */
const KEY = "moviecard.visitor-cards"

export interface VisitorCard {
  readonly card: Card
  readonly film: CatalogueFilm
}

export function readVisitorCards(): VisitorCard[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(stored) ? (stored as VisitorCard[]).filter((c) => c?.card?.seed !== undefined && c.film?.id) : []
  } catch {
    return []
  }
}

/** Prints the card of a film for the visitor, or gives back the one already won. */
export function winVisitorCard(film: CatalogueFilm, firstSerial: number, now: number = Date.now()): VisitorCard {
  const cards = readVisitorCards()
  const existing = cards.find((c) => c.film.id === film.id)
  if (existing) return existing

  const { seed, rarity, traits } = generateCardTraits(DEMO_USER_ID, film.id, now)
  const won: VisitorCard = {
    film,
    card: {
      id: `visitor-${film.id}`,
      user_id: DEMO_USER_ID,
      movie_id: film.id,
      seed,
      serial_number: firstSerial + cards.length,
      rarity,
      traits,
      image_url: null,
      created_at: new Date(now).toISOString(),
    },
  }
  try {
    window.localStorage.setItem(KEY, JSON.stringify([won, ...cards]))
  } catch {
    // Storage full or blocked: the card is still shown, it just will not be kept.
  }
  return won
}
