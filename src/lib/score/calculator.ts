import type { FilmSummary } from "@/lib/catalogue"

export interface CinephileScore {
  readonly total: number
  readonly filmsWatchedScore: number
  readonly movementCoverage: number
  readonly countryDiversity: number
  readonly eraCoverage: number
  readonly directorDepth: number
  readonly journeyCompletion: number
  readonly level: number
}

/** Points needed for each of the eight levels. */
export const LEVELS = [0, 11, 26, 41, 56, 71, 86, 96] as const

/** Names of the levels, in French then in English. */
export const LEVEL_NAMES: readonly (readonly [fr: string, en: string])[] = [
  ["Spectateur", "Spectator"],
  ["Curieux", "Curious"],
  ["Amateur", "Film fan"],
  ["Cinéphile", "Cinephile"],
  ["Cinéphile averti", "Seasoned cinephile"],
  ["Connaisseur", "Connoisseur"],
  ["Virtuose", "Virtuoso"],
  ["Légende", "Legend"],
]

const count = <K,>(keys: readonly K[]): Map<K, number> => {
  const counts = new Map<K, number>()
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1)
  return counts
}

/** Score out of 100 for the films seen and the share of guided journeys completed (0 to 1). */
export function cinephileScore(
  films: readonly Pick<FilmSummary, "director" | "country" | "year" | "movement">[],
  journeyShare = 0
): CinephileScore {
  // Films seen: 30 points at 200 films
  const filmsWatchedScore = Math.min(30, Math.round((films.length / 200) * 30))

  // Movements: 20 points when all 22 have at least two films
  const movements = count(films.flatMap((f) => (f.movement ? [f.movement] : [])))
  const movementCoverage = Math.round(([...movements.values()].filter((n) => n >= 2).length / 22) * 20)

  // Countries: 15 points at 40 countries
  const countryDiversity = Math.min(15, Math.round((new Set(films.flatMap((f) => f.country)).size / 40) * 15))

  // Decades: 15 points for the eleven decades from the 1920s to the 2020s
  const eraCoverage = Math.min(15, Math.round((new Set(films.map((f) => Math.floor(f.year / 10))).size / 11) * 15))

  // Directors: 2 points for each one seen three times or more
  const directors = count(films.map((f) => f.director))
  const directorDepth = Math.min(10, [...directors.values()].filter((n) => n >= 3).length * 2)

  const journeyCompletion = Math.round(journeyShare * 10)

  const total =
    filmsWatchedScore + movementCoverage + countryDiversity + eraCoverage + directorDepth + journeyCompletion

  return {
    total, filmsWatchedScore, movementCoverage, countryDiversity, eraCoverage, directorDepth, journeyCompletion,
    level: LEVELS.findLastIndex((min) => total >= min) + 1,
  }
}
