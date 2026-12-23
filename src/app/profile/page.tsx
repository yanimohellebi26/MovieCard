import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Page, PageTitle } from "@/components/layout/page"
import { isDemoUser } from "@/lib/demo"
import { countAchievements } from "@/lib/supabase/queries/achievements"
import { countUserCards } from "@/lib/supabase/queries/cards"
import { getProfile } from "@/lib/supabase/queries/profiles"
import { countUserMovies } from "@/lib/supabase/queries/user-movies"
import { createClient } from "@/lib/supabase/server"
import { LogoutButton } from "./logout-button"

export const metadata: Metadata = { title: "Mon compte, MovieCard" }

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login?redirect=/profile")

  const [profile, films, cards, badges] = await Promise.all([
    getProfile(supabase, user.id),
    countUserMovies(supabase, user.id),
    countUserCards(supabase, user.id),
    countAchievements(supabase, user.id),
  ])

  const rows = [
    { href: "/progress", label: "Films vus", value: films },
    { href: "/collection", label: "Cartes", value: cards },
    { href: "/progress", label: "Badges", value: badges },
  ]

  return (
    <Page className="max-w-2xl">
      <PageTitle title={isDemoUser(user) ? "Visiteur" : profile?.display_name ?? user.email?.split("@")[0] ?? "Mon compte"}>
        <p>{isDemoUser(user) ? "Compte de démonstration, en lecture seule" : user.email}</p>
      </PageTitle>
      <ul className="mb-10">
        {rows.map(({ href, label, value }) => (
          <li key={label} className="border-t border-rule last:border-b">
            <Link href={href} className="group flex items-baseline justify-between py-4">
              <span className="group-hover:underline underline-offset-4">{label}</span>
              <span className="poster-type text-3xl">{value}</span>
            </Link>
          </li>
        ))}
      </ul>
      <LogoutButton />
    </Page>
  )
}
