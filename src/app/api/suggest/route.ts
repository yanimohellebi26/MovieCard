import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { suggestMovie } from "@/lib/suggestion/engine"

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const body = await request.json()
  const { filters, excludeIds } = body as {
    filters?: { genre?: string; country?: string; maxRuntime?: number; decade?: string }
    excludeIds?: string[]
  }

  const movie = await suggestMovie(supabase, user.id, filters, excludeIds ?? [])

  if (!movie) {
    return NextResponse.json(
      { error: "Aucun film ne correspond à ces filtres. Retirez-en un." },
      { status: 404 }
    )
  }

  return NextResponse.json({ movie })
}
