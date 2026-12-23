import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getProfile } from "@/lib/supabase/queries/profiles"
import { countUserMovies } from "@/lib/supabase/queries/user-movies"
import { countUserCards } from "@/lib/supabase/queries/cards"
import { countAchievements } from "@/lib/supabase/queries/achievements"
import { LogoutButton } from "./logout-button"

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?redirect=/profile")

  const [profile, totalWatched, totalCards, totalBadges] = await Promise.all([
    getProfile(supabase, user.id),
    countUserMovies(supabase, user.id),
    countUserCards(supabase, user.id),
    countAchievements(supabase, user.id),
  ])

  const displayName = profile?.display_name ?? user.email?.split("@")[0] ?? "Cinéphile"

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-full bg-[var(--accent)]/20 flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl font-bold text-[var(--accent)]">
            {displayName.charAt(0).toUpperCase()}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          {displayName}
        </h1>
        <p className="text-sm text-[var(--muted)]">{user.email}</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-[var(--foreground)]">{totalWatched}</p>
          <p className="text-xs text-[var(--muted)]">Films</p>
        </div>
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-[var(--foreground)]">{totalCards}</p>
          <p className="text-xs text-[var(--muted)]">Cartes</p>
        </div>
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-[var(--foreground)]">{totalBadges}</p>
          <p className="text-xs text-[var(--muted)]">Badges</p>
        </div>
      </div>

      <LogoutButton />
    </div>
  )
}
