import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getMovieById } from "@/lib/supabase/queries/movies"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()

  const movie = await getMovieById(supabase, id)

  if (!movie) {
    return NextResponse.json({ error: "Film non trouvé" }, { status: 404 })
  }

  return NextResponse.json({ movie })
}
