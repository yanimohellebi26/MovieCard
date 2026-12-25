import type { Metadata } from "next"
import Link from "next/link"
import { DeviceData } from "@/components/journal/device-data"
import { Page, PageTitle } from "@/components/layout/page"
import { getLanguage } from "@/lib/i18n/server"
import { getAccount } from "@/lib/supabase/account"
import { countAchievements } from "@/lib/supabase/queries/achievements"
import { countUserCards } from "@/lib/supabase/queries/cards"
import { getProfile } from "@/lib/supabase/queries/profiles"
import { countUserMovies } from "@/lib/supabase/queries/user-movies"
import { LogoutButton } from "./logout-button"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Mes données, MovieCard", "My data, MovieCard") }
}

export default async function ProfilePage() {
  const [{ t }, { supabase, account }] = await Promise.all([getLanguage(), getAccount()])

  if (!account) {
    return (
      <Page className="max-w-2xl">
        <PageTitle title={t("Mes données", "My data")}>
          <p>
            {t(
              "Pas besoin de compte : vos films, vos cartes et vos avis sont gardés dans ce navigateur, d'une visite à l'autre.",
              "No account needed: your films, cards and reviews are kept in this browser, from one visit to the next."
            )}
          </p>
        </PageTitle>
        <DeviceData />
        <p className="mt-10 border-t border-rule pt-6 text-[0.9375rem] leading-relaxed text-muted">
          <Link href="/privacy" className="text-link lone-link">{t("Ce que le site garde, et où", "What the site keeps, and where")}</Link>
          <br />
          {t("Vous avez déjà un compte ?", "Already have an account?")}{" "}
          <Link href="/login" className="text-link lone-link">{t("Se connecter", "Sign in")}</Link>
        </p>
      </Page>
    )
  }

  const [profile, films, cards, badges] = await Promise.all([
    getProfile(supabase, account.id),
    countUserMovies(supabase, account.id),
    countUserCards(supabase, account.id),
    countAchievements(supabase, account.id),
  ])

  const rows = [
    { href: "/progress", label: t("Films vus", "Films watched"), value: films },
    { href: "/collection", label: t("Cartes", "Cards"), value: cards },
    { href: "/progress", label: "Badges", value: badges },
  ]

  return (
    <Page className="max-w-2xl">
      <PageTitle title={profile?.display_name ?? account.email?.split("@")[0] ?? t("Mon compte", "My account")}>
        <p>{account.email}</p>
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
