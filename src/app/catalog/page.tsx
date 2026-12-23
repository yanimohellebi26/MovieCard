import { createClient } from "@/lib/supabase/server"
import { getAllGenres, getAllCountries } from "@/lib/supabase/queries/movies"
import { CatalogClient } from "./catalog-client"

export const metadata = {
  title: "Catalogue | MovieCard",
  description: "Les 341 films de MovieCard, par genre, pays et époque",
}

export default async function CatalogPage() {
  const supabase = await createClient()

  const [genres, countries] = await Promise.all([
    getAllGenres(supabase),
    getAllCountries(supabase),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          Catalogue
        </h1>
        <p className="text-[var(--muted)] mt-1">
          Des films de 44 pays, de 1920 à aujourd&apos;hui
        </p>
      </div>

      <CatalogClient genres={genres} countries={countries} />
    </div>
  )
}
