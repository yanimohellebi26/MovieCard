import { createClient } from "@supabase/supabase-js"
import { unstable_cache } from "next/cache"
import type { Movie } from "@/types"

/** What a list, a card or the marquee needs to know about a film. */
export type FilmSummary = Pick<
  Movie,
  | "id" | "title" | "original_title" | "year" | "director" | "country" | "genre"
  | "runtime" | "poster_url" | "backdrop_url" | "movement" | "imdb_rating" | "language"
>

export interface CatalogueFilm extends FilmSummary {
  /** Rank in the catalogue by year then title: the "12" printed as "12 / 341". */
  readonly number: number
}

const COLUMNS =
  "id, title, original_title, year, director, country, genre, runtime, poster_url, backdrop_url, movement, imdb_rating, language"

/** Numbers the films the way a set of lobby cards is numbered: from the oldest to the newest. */
export function numberFilms(films: readonly FilmSummary[]): CatalogueFilm[] {
  return [...films]
    .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, "en") || a.id.localeCompare(b.id))
    .map((film, i) => ({ ...film, number: i + 1 }))
}

/** Films, journeys and challenges are public: no cookie, so the result is shared by every visitor. */
const publicClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

const loadCatalogue = unstable_cache(
  async (): Promise<CatalogueFilm[]> => {
    const supabase = publicClient()
    const { data, error } = await supabase.from("movies").select(COLUMNS)
    if (error) throw error
    return numberFilms((data ?? []) as unknown as FilmSummary[])
  },
  ["catalogue-v2"],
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

/** The films of each journey and of each challenge. */
export interface FilmSets {
  readonly journeys: readonly (readonly string[])[]
  readonly challenges: readonly (readonly string[])[]
}

const loadFilmSets = unstable_cache(
  async (): Promise<FilmSets> => {
    const supabase = publicClient()
    const [steps, challenges] = await Promise.all([
      supabase.from("journey_steps").select("journey_id, movie_id"),
      supabase.from("challenges").select("movie_ids"),
    ])
    if (steps.error) throw steps.error
    if (challenges.error) throw challenges.error
    const journeys = Map.groupBy(steps.data as { journey_id: string; movie_id: string }[], (s) => s.journey_id)
    return {
      journeys: [...journeys.values()].map((list) => list.map((s) => s.movie_id)),
      challenges: (challenges.data as { movie_ids: string[] }[]).map((c) => c.movie_ids),
    }
  },
  ["film-sets"],
  { revalidate: 3600 }
)

/** Empty when the database does not answer: the score then counts no journey. */
export async function getFilmSets(): Promise<FilmSets> {
  try {
    return await loadFilmSets()
  } catch (error) {
    console.error("Journeys unavailable:", error)
    return { journeys: [], challenges: [] }
  }
}
