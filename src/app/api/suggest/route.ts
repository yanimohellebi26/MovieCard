import { NextResponse, type NextRequest } from "next/server"
import { getCatalogue } from "@/lib/catalogue"
import { clientIp, createRateLimiter } from "@/lib/rate-limit"
import { createClient } from "@/lib/supabase/server"
import { suggestMovie } from "@/lib/suggestion/engine"
import { drawFilm, type DrawFilters } from "@/lib/tonight"

const limiter = createRateLimiter(40, 60_000)

/**
 * Draws a film. With an account, the draw favours what the person has not explored yet;
 * without one, every film that matches the filters has the same chance.
 */
export async function POST(request: NextRequest) {
  const limit = limiter.check(clientIp(request.headers))
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Trop de tirages d'affilée. Attendez une minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    )
  }

  const body = (await request.json().catch(() => null)) as {
    filters?: DrawFilters
    excludeIds?: string[]
  } | null
  const filters = body?.filters ?? {}
  const excludeIds = Array.isArray(body?.excludeIds) ? body.excludeIds.slice(-400) : []

  const supabase = await createClient()
  const [{ data: auth }, films] = await Promise.all([supabase.auth.getUser(), getCatalogue()])

  if (films.length === 0) {
    return NextResponse.json({ error: "Le catalogue ne répond pas. Réessayez dans un instant." }, { status: 503 })
  }

  const suggested = auth.user ? await suggestMovie(supabase, auth.user.id, filters, excludeIds) : null
  const movie = suggested
    ? films.find((f) => f.id === suggested.id)
    : auth.user
      ? undefined
      : drawFilm(films, filters, excludeIds)

  if (!movie) {
    return NextResponse.json(
      { error: "Aucun film ne correspond à ces filtres. Retirez-en un." },
      { status: 404 }
    )
  }

  return NextResponse.json({ movie })
}
