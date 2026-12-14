import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { demoReadOnlyResponse, isDemoUser } from "@/lib/demo"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"
import { getUserCardForMovie, createCard, getNextSerialNumber } from "@/lib/supabase/queries/cards"
import { generateCardTraits } from "@/lib/card-engine/generator"

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (isDemoUser(user)) {
    return demoReadOnlyResponse()
  }

  const { movieId } = (await request.json()) as { movieId: string }

  if (!movieId) {
    return NextResponse.json({ error: "movieId requis" }, { status: 400 })
  }

  // Verify the user has watched this movie
  const userMovie = await getUserMovie(supabase, user.id, movieId)
  if (!userMovie || userMovie.status !== "watched") {
    return NextResponse.json(
      { error: "Tu dois avoir vu ce film pour générer une card" },
      { status: 403 }
    )
  }

  // Check if a card already exists
  const existing = await getUserCardForMovie(supabase, user.id, movieId)
  if (existing) {
    return NextResponse.json({ card: existing })
  }

  // Generate the card
  const generated = generateCardTraits(user.id, movieId, Date.now())
  const serialNumber = await getNextSerialNumber(supabase)

  const card = await createCard(supabase, {
    user_id: user.id,
    movie_id: movieId,
    seed: generated.seed,
    serial_number: serialNumber,
    rarity: generated.rarity,
    traits: {
      ...generated.traits,
      palette: [
        generated.palette.primary,
        generated.palette.secondary,
        generated.palette.tertiary,
        generated.palette.accent,
      ],
    },
  })

  return NextResponse.json({ card, palette: generated.palette })
}
