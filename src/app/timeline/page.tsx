import { createClient } from "@/lib/supabase/server"
import { getMovements } from "@/lib/supabase/queries/movements"
import { TimelineClient } from "./timeline-client"
import type { Movie, Movement } from "@/types"

export const metadata = {
  title: "Frise chronologique — MovieCard",
  description: "Explorez l'histoire du cinema a travers les mouvements, les realisateurs et les films cles.",
}

interface DecadeData {
  readonly decade: number
  readonly movies: readonly Pick<Movie, "id" | "title" | "year" | "director" | "poster_url" | "movement" | "genre" | "country" | "imdb_rating">[]
}

export default async function TimelinePage() {
  const supabase = await createClient()

  let movements: Movement[] = []
  try {
    movements = await getMovements(supabase)
  } catch {
    // Table may not exist yet
  }

  // Fetch all movies with minimal fields for the timeline
  const { data: rawMovies } = await supabase
    .from("movies")
    .select("id, title, year, director, poster_url, movement, genre, country, imdb_rating")
    .order("year", { ascending: true })

  const movies = (rawMovies ?? []) as DecadeData["movies"][number][]

  // Group movies by decade
  const decadeMap = new Map<number, DecadeData["movies"][number][]>()
  for (const m of movies) {
    const decade = Math.floor(m.year / 10) * 10
    const list = decadeMap.get(decade) ?? []
    list.push(m)
    decadeMap.set(decade, list)
  }

  const decades: readonly DecadeData[] = Array.from(decadeMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([decade, movies]) => ({ decade, movies }))

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
        Frise chronologique
      </h1>
      <p className="text-[var(--muted)] mb-8">
        Explorez l&apos;histoire du cinema a travers les decennies, les mouvements et les films cles.
      </p>

      <TimelineClient decades={decades} movements={movements} />
    </div>
  )
}
