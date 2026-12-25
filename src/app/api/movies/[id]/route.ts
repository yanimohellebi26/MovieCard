import { NextResponse, type NextRequest } from "next/server"
import { refuse } from "@/lib/api/input"
import { requestLanguage } from "@/lib/i18n/server"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const movie = await getMovieById(await createClient(), id)
  if (!movie) return refuse(404, requestLanguage(request).t("Film introuvable.", "Film not found."))
  return NextResponse.json({ movie })
}
