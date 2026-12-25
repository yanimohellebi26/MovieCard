import { NextResponse, type NextRequest } from "next/server"
import { isUuid, readObject, refuse } from "@/lib/api/input"
import { getCatalogue } from "@/lib/catalogue"
import { requestLanguage } from "@/lib/i18n/server"
import { clientIp, createRateLimiter } from "@/lib/rate-limit"
import { getAccount } from "@/lib/supabase/account"
import { suggestMovie } from "@/lib/suggestion/engine"
import { drawFilm, parseFilters } from "@/lib/tonight"

const limiter = createRateLimiter(40, 60_000)

/**
 * Draws a film. With an account, the draw favours what the person has not explored yet;
 * without one, every film that matches the filters has the same chance. The browser sends
 * the films already seen or refused.
 */
export async function POST(request: NextRequest) {
  const { t } = requestLanguage(request)
  const limit = limiter.check(clientIp(request.headers))
  if (!limit.allowed) {
    return refuse(429, t("Trop de tirages d'affilée. Attendez une minute.", "Too many draws in a row. Wait a minute."), {
      "Retry-After": String(limit.retryAfterSeconds),
    })
  }

  const body = await readObject(request)
  const filters = parseFilters(body?.filters ?? {})
  const excluded = body?.excludeIds ?? []
  if (!body || !filters || !Array.isArray(excluded) || !excluded.every(isUuid)) {
    return refuse(400, t("Ce tirage n'est pas valide.", "This draw is not valid."))
  }
  const excludeIds: string[] = excluded.slice(-400)

  const [{ supabase, account }, films] = await Promise.all([getAccount(), getCatalogue()])
  if (films.length === 0) {
    return refuse(503, t("Le catalogue ne répond pas. Réessayez dans un instant.", "The catalog is not responding. Try again in a moment."))
  }

  const suggested = account ? await suggestMovie(supabase, account.id, filters, excludeIds) : null
  const movie = account ? films.find((f) => f.id === suggested?.id) : drawFilm(films, filters, excludeIds)
  if (!movie) {
    return refuse(404, t("Aucun film ne correspond à ces filtres. Retirez-en un.", "No film matches these filters. Remove one."))
  }
  return NextResponse.json({ movie })
}
