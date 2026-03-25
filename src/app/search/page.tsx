import { Suspense } from "react"
import { SearchClient } from "./search-client"

export const metadata = {
  title: "Recherche — MovieCard",
  description: "Rechercher des films, realisateurs, mouvements et termes de cinema.",
}

export default function SearchPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Suspense fallback={<SearchFallback />}>
        <SearchClient />
      </Suspense>
    </div>
  )
}

function SearchFallback() {
  return (
    <div className="animate-pulse">
      <div className="h-14 bg-[var(--card-border)] rounded-xl mb-6" />
      <div className="h-4 w-48 bg-[var(--card-border)] rounded" />
    </div>
  )
}
