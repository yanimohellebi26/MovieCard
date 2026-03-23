import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAllGenres, getAllCountries } from "@/lib/supabase/queries/movies"

export async function GET() {
  const supabase = await createClient()

  const [genres, countries] = await Promise.all([
    getAllGenres(supabase),
    getAllCountries(supabase),
  ])

  return NextResponse.json({ genres, countries })
}
