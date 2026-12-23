import { hashString } from "@/lib/card-engine/prng"
import type { CatalogueFilm } from "@/lib/catalogue"

/** "2026-12-23" in Paris, where the evening of the marquee takes place. */
export function parisDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(date)
}

/** The film of the evening: the same for everyone, a new one each day. */
export function filmOfTheDay(films: readonly CatalogueFilm[], date: Date): CatalogueFilm | null {
  const candidates = films.filter((f) => f.poster_url && f.backdrop_url)
  if (candidates.length === 0) return null
  return candidates[hashString(`fronton-${parisDay(date)}`) % candidates.length]
}

export interface DrawFilters {
  readonly genre?: string
  readonly country?: string
  readonly maxRuntime?: number
  readonly decade?: string
}

/** Plain draw for someone without an account: every film that matches has the same chance. */
export function drawFilm(
  films: readonly CatalogueFilm[],
  filters: DrawFilters = {},
  excludeIds: readonly string[] = [],
  random: () => number = Math.random
): CatalogueFilm | null {
  const excluded = new Set(excludeIds)
  const decade = filters.decade ? Number.parseInt(filters.decade, 10) : null
  const candidates = films.filter(
    (f) =>
      !excluded.has(f.id) &&
      (!filters.genre || f.genre.includes(filters.genre)) &&
      (!filters.country || f.country.includes(filters.country)) &&
      (!filters.maxRuntime || (f.runtime !== null && f.runtime <= filters.maxRuntime)) &&
      (decade === null || (f.year >= decade && f.year < decade + 10))
  )
  return candidates.length === 0 ? null : candidates[Math.floor(random() * candidates.length)]
}
