import { NextResponse, type NextRequest } from "next/server"
import { isUuid, readObject, refuse } from "@/lib/api/input"
import { generateCardTraits } from "@/lib/card-engine/generator"
import { requestLanguage } from "@/lib/i18n/server"
import { getAccount } from "@/lib/supabase/account"
import { createCard, getNextSerialNumber, getUserCardForMovie } from "@/lib/supabase/queries/cards"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"

export async function POST(request: NextRequest) {
  const { t } = requestLanguage(request)
  const { supabase, account } = await getAccount()
  if (!account) return refuse(401, t("Connectez-vous d'abord.", "Sign in first."))

  const movieId = (await readObject(request))?.movieId
  if (!isUuid(movieId)) return refuse(400, t("Il faut un film valide.", "A valid film is needed."))

  const userMovie = await getUserMovie(supabase, account.id, movieId)
  if (userMovie?.status !== "watched") {
    return refuse(403, t("Il faut avoir vu ce film pour obtenir sa carte.", "You need to have seen this film to get its card."))
  }

  const existing = await getUserCardForMovie(supabase, account.id, movieId)
  if (existing) return NextResponse.json({ card: existing })

  const generated = generateCardTraits(account.id, movieId, Date.now())
  const card = await createCard(supabase, {
    user_id: account.id,
    movie_id: movieId,
    seed: generated.seed,
    serial_number: await getNextSerialNumber(supabase),
    rarity: generated.rarity,
    traits: { ...generated.traits },
  })
  return NextResponse.json({ card, created: true })
}
