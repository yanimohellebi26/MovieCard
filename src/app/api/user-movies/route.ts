import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { demoReadOnlyResponse, isDemoUser } from "@/lib/demo"
import { createUserMovie, getUserMovies } from "@/lib/supabase/queries/user-movies"
import type { MovieStatus } from "@/types"

export async function GET() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const userMovies = await getUserMovies(supabase, user.id)
  return NextResponse.json({ userMovies })
}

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

  const body = await request.json()
  const { movieId, status } = body as {
    movieId: string
    status: MovieStatus
  }

  if (!movieId || !status) {
    return NextResponse.json(
      { error: "movieId et status requis" },
      { status: 400 }
    )
  }

  const userMovie = await createUserMovie(supabase, user.id, movieId, status)
  return NextResponse.json({ userMovie })
}
