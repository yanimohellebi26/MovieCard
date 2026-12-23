import { createClient } from "@supabase/supabase-js"
import { unstable_cache } from "next/cache"
import type { Movie } from "@/types"

/** What a list, a card or the marquee needs to know about a film. */
export type FilmSummary = Pick<
  Movie,
  | "id" | "title" | "original_title" | "year" | "director" | "country" | "genre"
  | "runtime" | "poster_url" | "backdrop_url" | "movement" | "imdb_rating"
>

export interface CatalogueFilm extends FilmSummary {
  /** Rank in the catalogue by year then title: the "12" printed as "12 / 341". */
  readonly number: number
}

const COLUMNS =
  "id, title, original_title, year, director, country, genre, runtime, poster_url, backdrop_url, movement, imdb_rating"

/** Numbers the films the way a set of lobby cards is numbered: from the oldest to the newest. */
export function numberFilms(films: readonly FilmSummary[]): CatalogueFilm[] {
  return [...films]
    .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, "en") || a.id.localeCompare(b.id))
    .map((film, i) => ({ ...film, number: i + 1 }))
}

const loadCatalogue = unstable_cache(
  async (): Promise<CatalogueFilm[]> => {
    // The films are public: no cookie, so the result is shared by every visitor.
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )
    const { data, error } = await supabase.from("movies").select(COLUMNS)
    if (error) throw error
    return numberFilms((data ?? []) as unknown as FilmSummary[])
  },
  ["catalogue-v1"],
  { revalidate: 3600 }
)

/** The whole catalogue, in order. Empty when the database does not answer. */
export async function getCatalogue(): Promise<CatalogueFilm[]> {
  try {
    return await loadCatalogue()
  } catch (error) {
    console.error("Catalogue unavailable:", error)
    return []
  }
}

export interface FilmNumbers {
  readonly total: number
  readonly byId: Readonly<Record<string, number>>
}

export async function getFilmNumbers(): Promise<FilmNumbers> {
  const films = await getCatalogue()
  return { total: films.length, byId: Object.fromEntries(films.map((f) => [f.id, f.number])) }
}
