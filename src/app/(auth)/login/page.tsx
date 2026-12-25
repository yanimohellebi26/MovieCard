import type { Metadata } from "next"
import Link from "next/link"
import { LoginForm } from "@/components/auth/login-form"
import { Page, PageTitle } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"
import { localPath } from "@/lib/api/input"
import { getLanguage } from "@/lib/i18n/server"
import { isSignupOpen } from "@/lib/signup"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Connexion, MovieCard", "Sign in, MovieCard") }
}

interface LoginPageProps {
  readonly searchParams: Promise<{ redirect?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ t }, { redirect }] = await Promise.all([getLanguage(), searchParams])

  return (
    <Page className="max-w-5xl">
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        <div>
          <PageTitle title={t("Connexion", "Sign in")}>
            <p>{t("Pour les comptes déjà ouverts.", "For accounts that already exist.")}</p>
          </PageTitle>
          <LoginForm redirect={localPath(typeof redirect === "string" ? redirect : null)} />
          <p className="mt-6 text-[0.9375rem] leading-relaxed text-muted">
            {isSignupOpen() ? (
              <Link href="/register" className="text-link lone-link">{t("Créer un compte", "Create an account")}</Link>
            ) : (
              t("Les inscriptions sont fermées pour l'instant.", "New sign-ups are closed for now.")
            )}
          </p>
        </div>

        <div className="sheet self-start p-7 sm:p-9">
          <h2 className="poster-type text-4xl">{t("Pas besoin de compte", "No account needed")}</h2>
          <p className="mt-4 leading-relaxed text-muted">
            {t(
              "Tirez des films, gagnez des cartes, notez-les, interrogez CinéBot : tout marche sans compte. Votre collection reste dans ce navigateur.",
              "Draw films, win cards, rate them, ask CinéBot: everything works without an account. Your collection stays in this browser."
            )}
          </p>
          <Link href="/" className={buttonClass("primary", "mt-6")}>{t("Voir le film de ce soir", "See tonight's film")}</Link>
        </div>
      </div>
    </Page>
  )
}
