import { generateCardTraits } from "@/lib/card-engine/generator"
import { RARITIES } from "@/lib/card-engine/constants"
import type { Rarity } from "@/types"

/**
 * What someone without an account has done on the site: films seen, marks, reviews, cards.
 * It lives in this browser only (see store.ts). An account's rows are read into the same
 * shape, so that the collection, the score and the year are computed once.
 */
export interface JournalCard {
  readonly seed: number
  readonly rarity: Rarity
  readonly serial: number
  readonly createdAt: string
}

export interface JournalEntry {
  readonly filmId: string
  readonly status: "watching" | "watched"
  readonly watchedAt: string | null
  readonly rating: number | null
  readonly comment: string | null
  readonly card: JournalCard | null
}

export type Journal = readonly JournalEntry[]

export const MAX_COMMENT = 500

const isDate = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value))

function parseCard(value: unknown): JournalCard | null {
  const card = value as Partial<JournalCard> | null
  if (!card || typeof card !== "object") return null
  if (!Number.isInteger(card.seed) || !RARITIES.includes(card.rarity as Rarity) || !isDate(card.createdAt)) return null
  return {
    seed: card.seed as number,
    rarity: card.rarity as Rarity,
    serial: Number.isInteger(card.serial) ? (card.serial as number) : 1,
    createdAt: card.createdAt,
  }
}

function parseEntry(value: unknown): JournalEntry | null {
  const entry = value as Partial<JournalEntry> | null
  if (!entry || typeof entry !== "object" || typeof entry.filmId !== "string" || !entry.filmId) return null
  if (entry.status !== "watching" && entry.status !== "watched") return null
  const rating = entry.rating
  return {
    filmId: entry.filmId,
    status: entry.status,
    watchedAt: isDate(entry.watchedAt) ? entry.watchedAt : null,
    rating: Number.isInteger(rating) && rating! >= 1 && rating! <= 10 ? rating! : null,
    comment: typeof entry.comment === "string" && entry.comment ? entry.comment.slice(0, MAX_COMMENT) : null,
    card: parseCard(entry.card),
  }
}

/** Reads what the browser kept. Anything damaged is left out, the rest is kept. */
export function parseJournal(text: string | null): Journal {
  try {
    const stored: unknown = JSON.parse(text ?? "[]")
    if (!Array.isArray(stored)) return []
    const seen = new Set<string>()
    return stored.flatMap((value) => {
      const entry = parseEntry(value)
      if (!entry || seen.has(entry.filmId)) return []
      seen.add(entry.filmId)
      return [entry]
    })
  } catch {
    return []
  }
}

/** Cards won before December 25, 2026 were kept whole, film included, under another key. */
export function journalFromOldCards(text: string | null): Journal {
  try {
    const stored: unknown = JSON.parse(text ?? "[]")
    if (!Array.isArray(stored)) return []
    const entries = stored.map((value) => {
      const { card, film } = (value ?? {}) as {
        card?: { seed?: number; rarity?: Rarity; created_at?: string }
        film?: { id?: string }
      }
      return {
        filmId: film?.id,
        status: "watched",
        watchedAt: card?.created_at,
        rating: null,
        comment: null,
        card: card && { seed: card.seed, rarity: card.rarity, createdAt: card.created_at },
      }
    })
    // Newest first in the old list: the oldest card is number 1.
    return parseJournal(JSON.stringify(entries)).map((entry, i, all) =>
      entry.card ? { ...entry, card: { ...entry.card, serial: all.length - i } } : entry
    )
  } catch {
    return []
  }
}

export const findEntry = (journal: Journal, filmId: string): JournalEntry | undefined =>
  journal.find((e) => e.filmId === filmId)

export const watchedEntries = (journal: Journal): JournalEntry[] => journal.filter((e) => e.status === "watched")

const replaceEntry = (journal: Journal, entry: JournalEntry): Journal => [
  entry,
  ...journal.filter((e) => e.filmId !== entry.filmId),
]

export function planFilm(journal: Journal, filmId: string): Journal {
  if (findEntry(journal, filmId)) return journal
  return replaceEntry(journal, { filmId, status: "watching", watchedAt: null, rating: null, comment: null, card: null })
}

/** Marks a film as seen and prints its card, once. */
export function watchFilm(journal: Journal, filmId: string, now: number = Date.now()): Journal {
  const existing = findEntry(journal, filmId)
  if (existing?.status === "watched" && existing.card) return journal
  const at = new Date(now).toISOString()
  const { seed, rarity } = generateCardTraits("visitor", filmId, now)
  const serial = Math.max(0, ...journal.map((e) => e.card?.serial ?? 0)) + 1
  return replaceEntry(journal, {
    filmId,
    status: "watched",
    watchedAt: existing?.watchedAt ?? at,
    rating: existing?.rating ?? null,
    comment: existing?.comment ?? null,
    card: { seed, rarity, serial, createdAt: at },
  })
}

/** Saves a mark and a review. A film that is reviewed has been seen: it gets its card too. */
export function reviewFilm(
  journal: Journal,
  filmId: string,
  rating: number,
  comment: string | null,
  now: number = Date.now()
): Journal {
  return watchFilm(journal, filmId, now).map((e) =>
    e.filmId === filmId ? { ...e, rating, comment: comment?.trim().slice(0, MAX_COMMENT) || null } : e
  )
}
