import { NextResponse, type NextRequest } from "next/server"
import { isUuid, readObject, refuse } from "@/lib/api/input"
import { requestLanguage } from "@/lib/i18n/server"
import { getAccount } from "@/lib/supabase/account"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { createUserMovie, getUserMovies } from "@/lib/supabase/queries/user-movies"
import type { MovieStatus } from "@/types"

const STATUSES: readonly unknown[] = ["suggested", "watching", "watched"] satisfies MovieStatus[]

export async function GET(request: NextRequest) {
  const { t } = requestLanguage(request)
  const { supabase, account } = await getAccount()
  if (!account) return refuse(401, t("Connectez-vous d'abord.", "Sign in first."))
  return NextResponse.json({ userMovies: await getUserMovies(supabase, account.id) })
}

export async function POST(request: NextRequest) {
  const { t } = requestLanguage(request)
  const { supabase, account } = await getAccount()
  if (!account) return refuse(401, t("Connectez-vous d'abord.", "Sign in first."))

  const body = await readObject(request)
  if (!isUuid(body?.movieId) || !STATUSES.includes(body.status)) {
    return refuse(400, t("Il faut un film et un statut valides.", "A valid film and status are needed."))
  }
  if (!(await getMovieById(supabase, body.movieId))) return refuse(404, t("Film introuvable.", "Film not found."))

  const userMovie = await createUserMovie(supabase, account.id, body.movieId, body.status as MovieStatus)
  return NextResponse.json({ userMovie })
}
