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

/** The filters sent by a browser, or null when one of them cannot be a filter. */
export function parseFilters(value: unknown): DrawFilters | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null
  const { genre, country, maxRuntime, decade } = value as Record<string, unknown>
  const isText = (v: unknown) => v === undefined || (typeof v === "string" && v.length <= 60)
  if (!isText(genre) || !isText(country)) return null
  if (maxRuntime !== undefined && !(Number.isInteger(maxRuntime) && (maxRuntime as number) > 0)) return null
  if (decade !== undefined && !(typeof decade === "string" && /^(19|20)\d0$/.test(decade))) return null
  return { genre, country, maxRuntime, decade } as DrawFilters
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
