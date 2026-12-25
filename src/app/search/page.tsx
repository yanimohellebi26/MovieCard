import type { Metadata } from "next"
import { Suspense } from "react"
import { Page, PageTitle } from "@/components/layout/page"
import { getLanguage } from "@/lib/i18n/server"
import { SearchClient } from "./search-client"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Recherche, MovieCard", "Search, MovieCard"),
    description: t(
      "Rechercher un film, un cinéaste, un mouvement, un parcours ou un terme.",
      "Search for a film, a director, a movement, a journey or a term."
    ),
  }
}

export default async function SearchPage() {
  const { t } = await getLanguage()
  return (
    <Page className="max-w-3xl">
      <PageTitle title={t("Recherche", "Search")} />
      <Suspense>
        <SearchClient />
      </Suspense>
    </Page>
  )
}
