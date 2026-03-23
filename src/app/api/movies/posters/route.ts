import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("movies")
    .select("id, title, poster_url, year")
    .not("poster_url", "is", null)
    .limit(30)

  if (error) {
    return NextResponse.json({ posters: [] })
  }

  // Shuffle and return
  const shuffled = [...(data ?? [])].sort(() => Math.random() - 0.5)

  return NextResponse.json({
    posters: shuffled.map((m) => ({
      id: m.id,
      title: m.title,
      poster_url: m.poster_url,
      year: m.year,
    })),
  })
}
