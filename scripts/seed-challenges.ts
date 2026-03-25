import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

interface ChallengeData {
  readonly title: string
  readonly title_fr: string
  readonly description: string
  readonly movieTitles: readonly string[]
  readonly badge_key: string | null
  readonly weekOffset: number // weeks from now (0 = current, -1 = last week, etc.)
}

const CHALLENGES: readonly ChallengeData[] = [
  // Current week
  {
    title: "Cold War Cinema",
    title_fr: "Cinema de la Guerre Froide",
    description: "Explorez les tensions du XXe siecle a travers le prisme du cinema.",
    movieTitles: ["The Lives of Others", "Dr. Strangelove", "Cold War"],
    badge_key: "challenge_cold_war",
    weekOffset: 0,
  },
  // Next week
  {
    title: "Women Directors",
    title_fr: "Realisatrices",
    description: "Celebrez le cinema au feminin avec ces chefs-d'oeuvre signes par des realisatrices.",
    movieTitles: ["Portrait of a Lady on Fire", "The Piano", "Lost in Translation"],
    badge_key: "challenge_women_directors",
    weekOffset: 1,
  },
  // Week after
  {
    title: "Asian Horror",
    title_fr: "Horreur asiatique",
    description: "Plongez dans l'univers terrifiant du cinema d'horreur asiatique.",
    movieTitles: ["Audition", "Oldboy", "The Handmaiden"],
    badge_key: "challenge_asian_horror",
    weekOffset: 2,
  },
  // Past challenges
  {
    title: "Debut Films",
    title_fr: "Premiers films",
    description: "Des debuts fulgurants qui ont change l'histoire du cinema.",
    movieTitles: ["Breathless", "Reservoir Dogs", "Citizen Kane", "The 400 Blows"],
    badge_key: "challenge_debut_films",
    weekOffset: -1,
  },
  {
    title: "City Symphonies",
    title_fr: "Symphonies urbaines",
    description: "Quand la ville devient un personnage a part entiere.",
    movieTitles: ["Metropolis", "Taxi Driver", "Tokyo Story", "In the Mood for Love"],
    badge_key: "challenge_city_symphonies",
    weekOffset: -2,
  },
  {
    title: "Mind-Bending Cinema",
    title_fr: "Cinema vertigineux",
    description: "Des films qui repoussent les limites de la perception et de la realite.",
    movieTitles: ["Mulholland Drive", "Inception", "Stalker"],
    badge_key: "challenge_mind_bending",
    weekOffset: -3,
  },
  {
    title: "War on Screen",
    title_fr: "La guerre a l'ecran",
    description: "Les conflits du XXe siecle vus par les plus grands cineastes.",
    movieTitles: ["Apocalypse Now", "Come and See", "The Thin Red Line"],
    badge_key: null,
    weekOffset: -4,
  },
  {
    title: "Love Stories",
    title_fr: "Histoires d'amour",
    description: "L'amour sous toutes ses formes dans le cinema mondial.",
    movieTitles: ["In the Mood for Love", "Amelie", "Eternal Sunshine of the Spotless Mind"],
    badge_key: null,
    weekOffset: -5,
  },
]

async function main() {
  console.log("Seeding challenges...")

  // Get all movies to match by title
  const { data: allMovies, error: moviesError } = await supabase
    .from("movies")
    .select("id, title")

  if (moviesError) {
    console.error("Failed to fetch movies:", moviesError)
    process.exit(1)
  }

  const movieByTitle = new Map<string, string>()
  for (const m of allMovies ?? []) {
    movieByTitle.set(m.title.toLowerCase(), m.id)
  }

  const now = new Date()

  for (const challenge of CHALLENGES) {
    // Resolve movie IDs
    const movieIds: string[] = []
    for (const title of challenge.movieTitles) {
      const id = movieByTitle.get(title.toLowerCase())
      if (id) {
        movieIds.push(id)
      } else {
        console.warn(`  Movie not found: "${title}"`)
      }
    }

    if (movieIds.length === 0) {
      console.warn(`  Skipping "${challenge.title_fr}" — no movies found`)
      continue
    }

    // Calculate dates
    const start = new Date(now)
    start.setDate(start.getDate() + challenge.weekOffset * 7)
    start.setHours(0, 0, 0, 0)
    // Set to Monday
    const dayOfWeek = start.getDay()
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    start.setDate(start.getDate() + mondayOffset)

    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    end.setHours(23, 59, 59, 999)

    const { error } = await supabase.from("challenges").insert({
      title: challenge.title,
      title_fr: challenge.title_fr,
      description: challenge.description,
      movie_ids: movieIds,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      badge_key: challenge.badge_key,
    })

    if (error) {
      console.error(`  Error seeding "${challenge.title_fr}":`, error.message)
    } else {
      console.log(`  ✓ ${challenge.title_fr} (${movieIds.length} films, ${start.toLocaleDateString()} - ${end.toLocaleDateString()})`)
    }
  }

  console.log("Done!")
}

main()
