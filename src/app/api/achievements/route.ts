import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAchievements } from "@/lib/supabase/queries/achievements"
import { BADGES } from "@/lib/achievements/definitions"

export async function GET() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const achievements = await getAchievements(supabase, user.id)

  return NextResponse.json({
    achievements,
    totalPossible: BADGES.length,
  })
}
