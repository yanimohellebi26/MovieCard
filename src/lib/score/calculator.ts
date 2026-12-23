import type { SupabaseClient } from "@supabase/supabase-js"

export interface CinephileScore {
  readonly total: number
  readonly filmsWatchedScore: number
  readonly movementCoverage: number
  readonly countryDiversity: number
  readonly eraCoverage: number
  readonly directorDepth: number
  readonly journeyCompletion: number
  readonly title: string
  readonly titleFr: string
  readonly level: number
}

const TITLES: readonly { readonly min: number; readonly title: string; readonly titleFr: string; readonly level: number }[] = [
  { min: 0, title: "Spectateur", titleFr: "Spectateur", level: 1 },
  { min: 11, title: "Curieux", titleFr: "Curieux", level: 2 },
  { min: 26, title: "Amateur", titleFr: "Amateur", level: 3 },
  { min: 41, title: "Cinéphile", titleFr: "Cinéphile", level: 4 },
  { min: 56, title: "Cinéphile averti", titleFr: "Cinéphile averti", level: 5 },
  { min: 71, title: "Connaisseur", titleFr: "Connaisseur", level: 6 },
  { min: 86, title: "Virtuose", titleFr: "Virtuose", level: 7 },
  { min: 96, title: "Légende", titleFr: "Légende", level: 8 },
]

function getTitle(score: number): { title: string; titleFr: string; level: number } {
  for (let i = TITLES.length - 1; i >= 0; i--) {
    if (score >= TITLES[i].min) return TITLES[i]
  }
  return TITLES[0]
}

export async function calculateCinephileScore(
  supabase: SupabaseClient,
  userId: string
): Promise<CinephileScore> {
  // Fetch user's watched movies with details
  const { data: userMovies } = await supabase
    .from("user_movies")
    .select("movie_id")
    .eq("user_id", userId)
    .eq("status", "watched")

  const watchedIds = (userMovies ?? []).map((um) => um.movie_id)
  const filmCount = watchedIds.length

  if (filmCount === 0) {
    const t = getTitle(0)
    return {
      total: 0, filmsWatchedScore: 0, movementCoverage: 0,
      countryDiversity: 0, eraCoverage: 0, directorDepth: 0,
      journeyCompletion: 0, title: t.title, titleFr: t.titleFr, level: t.level,
    }
  }

  // Fetch movie details for watched films
  const { data: movies } = await supabase
    .from("movies")
    .select("id, director, country, year, movement, genre")
    .in("id", watchedIds)

  const watchedMovies = movies ?? []

  // 1. Films Watched (30%) — 0 to 30 points, max at 200+ films
  const filmsWatchedScore = Math.min(30, Math.round((filmCount / 200) * 30))

  // 2. Movement Coverage (20%) — % of 22 movements with 2+ films
  const movementCounts = new Map<string, number>()
  for (const m of watchedMovies) {
    if (m.movement) {
      movementCounts.set(m.movement, (movementCounts.get(m.movement) ?? 0) + 1)
    }
  }
  const coveredMovements = Array.from(movementCounts.values()).filter((c) => c >= 2).length
  const movementCoverage = Math.round((coveredMovements / 22) * 20)

  // 3. Country Diversity (15%) — unique countries explored
  const countries = new Set<string>()
  for (const m of watchedMovies) {
    for (const c of (m.country as string[]) ?? []) {
      countries.add(c)
    }
  }
  // Assume ~40 countries in catalog as max
  const countryDiversity = Math.min(15, Math.round((countries.size / 40) * 15))

  // 4. Era Coverage (15%) — decades from 1920s to 2020s (11 decades)
  const decades = new Set<number>()
  for (const m of watchedMovies) {
    if (m.year) decades.add(Math.floor(m.year / 10) * 10)
  }
  const eraCoverage = Math.min(15, Math.round((decades.size / 11) * 15))

  // 5. Director Depth (10%) — directors with 3+ films watched
  const directorCounts = new Map<string, number>()
  for (const m of watchedMovies) {
    if (m.director) {
      directorCounts.set(m.director, (directorCounts.get(m.director) ?? 0) + 1)
    }
  }
  const deepDirectors = Array.from(directorCounts.values()).filter((c) => c >= 3).length
  const directorDepth = Math.min(10, deepDirectors * 2) // 5 deep directors = max

  // 6. Journey Completion (10%)
  const { data: completedJourneys } = await supabase
    .from("user_journeys")
    .select("id")
    .eq("user_id", userId)
    .not("completed_at", "is", null)

  const { count: totalJourneys } = await supabase
    .from("journeys")
    .select("id", { count: "exact", head: true })

  const journeyPct = (totalJourneys ?? 0) > 0
    ? (completedJourneys?.length ?? 0) / (totalJourneys ?? 1)
    : 0
  const journeyCompletion = Math.round(journeyPct * 10)

  const total = filmsWatchedScore + movementCoverage + countryDiversity +
    eraCoverage + directorDepth + journeyCompletion

  const t = getTitle(total)

  return {
    total,
    filmsWatchedScore,
    movementCoverage,
    countryDiversity,
    eraCoverage,
    directorDepth,
    journeyCompletion,
    title: t.title,
    titleFr: t.titleFr,
    level: t.level,
  }
}
