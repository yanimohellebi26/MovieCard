import type { Metadata } from "next"
import { Suspense } from "react"
import { Page, PageTitle } from "@/components/layout/page"
import { SearchClient } from "./search-client"

export const metadata: Metadata = {
  title: "Recherche, MovieCard",
  description: "Rechercher un film, un cinéaste, un mouvement, un parcours ou un terme.",
}

export default function SearchPage() {
  return (
    <Page className="max-w-3xl">
      <PageTitle title="Recherche" />
      <Suspense>
        <SearchClient />
      </Suspense>
    </Page>
  )
}
