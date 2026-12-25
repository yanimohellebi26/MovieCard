import type { FilmSets, FilmSummary } from "@/lib/catalogue"
import type { Journal } from "@/lib/journal/journal"
import { movementSlug } from "@/lib/movements"
import type { UserStats } from "./definitions"

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

const countBy = <K,>(keys: readonly (K | null)[]): Map<K, number> => {
  const counts = new Map<K, number>()
  for (const key of keys) if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1)
  return counts
}

/** Largest number of films seen within seven days. */
function maxFilmsInWeek(dates: readonly number[]): number {
  const sorted = [...dates].sort((a, b) => a - b)
  return Math.max(0, ...sorted.map((from) => sorted.filter((d) => d >= from && d - from <= WEEK_MS).length))
}

/** What the badges look at, for the films seen. `films` holds at least those of the journal. */
export function statsOf(
  journal: Journal,
  films: readonly FilmSummary[],
  sets: FilmSets,
  bestWeekly: number
): UserStats {
  const byId = new Map(films.map((f) => [f.id, f]))
  const watched = journal.filter((e) => e.status === "watched")
  const seen = watched.flatMap((e) => byId.get(e.filmId) ?? [])
  const cards = journal.flatMap((e) => (e.card ? [e.card] : []))
  const directorCounts = countBy(seen.map((f) => f.director))
  const seenIds = new Set(watched.map((e) => e.filmId))
  const isSeen = (id: string) => seenIds.has(id)
  const cardsOf = (rarity: string) => cards.filter((c) => c.rarity === rarity).length

  return {
    totalWatched: watched.length,
    uniqueCountries: new Set(seen.flatMap((f) => f.country)).size,
    uniqueGenres: new Set(seen.flatMap((f) => f.genre)).size,
    uniqueLanguages: new Set(seen.flatMap((f) => f.language ?? [])).size,
    pre1970Count: seen.filter((f) => f.year < 1970).length,
    pre1930Count: seen.filter((f) => f.year < 1930).length,
    post2010Count: seen.filter((f) => f.year >= 2010).length,
    maxDirectorCount: Math.max(0, ...directorCounts.values()),
    maxWeekendCount: 0,
    commentsCount: watched.filter((e) => e.comment).length,
    totalCards: cards.length,
    legendaryCards: cardsOf("legendary"),
    epicCards: cardsOf("epic"),
    rareCards: cardsOf("rare"),
    movementCounts: countBy(seen.map((f) => movementSlug(f.movement))),
    directorCounts,
    decadeCounts: countBy(seen.map((f) => Math.floor(f.year / 10) * 10)),
    longestFilmRuntime: Math.max(0, ...seen.map((f) => f.runtime ?? 0)),
    totalRuntimeMinutes: seen.reduce((sum, f) => sum + (f.runtime ?? 0), 0),
    maxFilmsInWeek: maxFilmsInWeek(watched.flatMap((e) => (e.watchedAt ? [Date.parse(e.watchedAt)] : []))),
    bestWeekly,
    startedJourneys: sets.journeys.filter((ids) => ids.some(isSeen)).length,
    completedJourneys: sets.journeys.filter((ids) => ids.every(isSeen)).length,
    completedChallenges: sets.challenges.filter((ids) => ids.every(isSeen)).length,
  }
}
