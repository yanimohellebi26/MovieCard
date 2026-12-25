import type { Metadata } from "next"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"
import { getLanguage } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Page introuvable, MovieCard", "Page not found, MovieCard") }
}

export default async function NotFound() {
  const { t } = await getLanguage()
  return (
    <Page>
      <PageTitle title={t("Cette page n'est pas à l'affiche", "This page is not showing")}>
        <p>
          {t(
            "L'adresse est fausse ou le film n'est plus au catalogue.",
            "The address is wrong or the film has left the catalog."
          )}
        </p>
      </PageTitle>
      <div className="flex flex-wrap gap-3">
        <Link href="/catalog" className={buttonClass()}>{t("Voir le catalogue", "See the catalog")}</Link>
        <Link href="/" className={buttonClass("secondary")}>{t("Retour à l'accueil", "Back to the home page")}</Link>
      </div>
    </Page>
  )
}
