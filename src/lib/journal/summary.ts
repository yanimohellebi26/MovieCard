import { BADGES } from "@/lib/achievements/definitions"
import { statsOf } from "@/lib/achievements/stats"
import type { CatalogueFilm, FilmSets, FilmSummary } from "@/lib/catalogue"
import { cinephileScore, type CinephileScore } from "@/lib/score/calculator"
import { calculateStreak } from "@/lib/streaks/calculator"
import { watchedEntries, type Journal } from "./journal"

/** Everything the progress page shows, for an account, for the example and for this browser. */
export interface Progress {
  readonly watched: number
  readonly score: CinephileScore
  readonly averageRating: number | null
  readonly cards: number
  readonly catalogueSize: number
  readonly minutes: number
  readonly currentWeeks: number
  readonly bestWeeks: number
  readonly genres: Readonly<Record<string, number>>
  readonly countries: Readonly<Record<string, number>>
  readonly badges: readonly string[]
}

/** What an account keeps in the database on top of its films. */
export interface AccountRecords {
  readonly bestWeeks: number
  readonly badges: readonly string[]
}

function tally(values: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1
  return counts
}

const seenFilms = <F extends FilmSummary>(journal: Journal, films: readonly F[]): F[] => {
  const byId = new Map(films.map((f) => [f.id, f]))
  return watchedEntries(journal).flatMap((e) => byId.get(e.filmId) ?? [])
}

export function progressOf(
  journal: Journal,
  films: readonly CatalogueFilm[],
  sets: FilmSets,
  records?: AccountRecords,
  now: Date = new Date()
): Progress {
  const watched = watchedEntries(journal)
  const seen = seenFilms(journal, films)
  const ratings = watched.flatMap((e) => (e.rating ? [e.rating] : []))
  const streak = calculateStreak(watched.flatMap((e) => (e.watchedAt ? [new Date(e.watchedAt)] : [])), now)
  const bestWeeks = Math.max(streak.bestWeekly, records?.bestWeeks ?? 0)
  const stats = statsOf(journal, films, sets, bestWeeks)

  return {
    watched: watched.length,
    score: cinephileScore(seen, sets.journeys.length > 0 ? stats.completedJourneys / sets.journeys.length : 0),
    averageRating: ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : null,
    cards: journal.filter((e) => e.card).length,
    catalogueSize: films.length,
    minutes: stats.totalRuntimeMinutes,
    currentWeeks: streak.currentWeekly,
    bestWeeks,
    genres: tally(seen.flatMap((f) => f.genre)),
    countries: tally(seen.flatMap((f) => f.country)),
    badges: records?.badges ?? BADGES.filter((b) => b.check(stats)).map((b) => b.key),
  }
}

export interface YearRecap {
  readonly year: number
  readonly films: number
  readonly hours: number
  readonly countries: number
  readonly favourite: { readonly director: string; readonly films: number } | null
  readonly best: { readonly film: CatalogueFilm; readonly rating: number } | null
  /** Films seen in each month, from January. */
  readonly months: readonly number[]
}

export function recapOf(journal: Journal, films: readonly CatalogueFilm[], year: number): YearRecap {
  const entries = watchedEntries(journal).filter((e) => e.watchedAt && new Date(e.watchedAt).getFullYear() === year)
  const seen = seenFilms(entries, films)
  const [favourite] = Object.entries(tally(seen.map((f) => f.director))).sort((a, b) => b[1] - a[1])
  const best = entries.reduce<Journal[number] | null>((a, b) => ((b.rating ?? 0) > (a?.rating ?? 0) ? b : a), null)
  const bestFilm = best && seen.find((f) => f.id === best.filmId)

  return {
    year,
    films: entries.length,
    hours: Math.round(seen.reduce((sum, f) => sum + (f.runtime ?? 0), 0) / 60),
    countries: new Set(seen.flatMap((f) => f.country)).size,
    favourite: favourite && favourite[1] > 1 ? { director: favourite[0], films: favourite[1] } : null,
    best: bestFilm && best.rating ? { film: bestFilm, rating: best.rating } : null,
    months: Array.from({ length: 12 }, (_, m) => entries.filter((e) => new Date(e.watchedAt!).getMonth() === m).length),
  }
}
