import type { Metadata } from "next"
import Link from "next/link"
import { RegisterForm } from "@/components/auth/register-form"
import { Page, PageTitle } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"
import { getLanguage } from "@/lib/i18n/server"
import { isSignupOpen } from "@/lib/signup"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Créer un compte, MovieCard", "Create an account, MovieCard") }
}

// SIGNUP_OPEN is read at each visit, not once at build time.
export const dynamic = "force-dynamic"

export default async function RegisterPage() {
  const { t } = await getLanguage()
  const signIn = (
    <p className="mt-6 text-[0.9375rem] text-muted">
      {t("Déjà un compte ?", "Already have an account?")}{" "}
      <Link href="/login" className="text-link inline-block py-2">{t("Se connecter", "Sign in")}</Link>
    </p>
  )

  if (!isSignupOpen()) {
    return (
      <Page className="max-w-2xl">
        <PageTitle title={t("Les inscriptions sont fermées", "Sign-ups are closed")}>
          <p>
            {t(
              "On ne peut pas créer de compte pour l'instant, et ce n'est pas nécessaire : tout le site marche sans, et votre collection est gardée dans ce navigateur.",
              "You cannot create an account for now, and you do not need one: the whole site works without it, and your collection is kept in this browser."
            )}
          </p>
        </PageTitle>
        <Link href="/" className={buttonClass()}>{t("Voir le film de ce soir", "See tonight's film")}</Link>
        {signIn}
      </Page>
    )
  }

  return (
    <Page className="max-w-lg">
      <PageTitle title={t("Créer un compte", "Create an account")}>
        <p>
          {t(
            "Pour garder vos cartes et votre progression d'un appareil à l'autre.",
            "To keep your cards and your progress from one device to another."
          )}
        </p>
      </PageTitle>
      <RegisterForm />
      {signIn}
    </Page>
  )
}
