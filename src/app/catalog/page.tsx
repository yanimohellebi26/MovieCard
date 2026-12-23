import type { Metadata } from "next"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { getCatalogue } from "@/lib/catalogue"
import { CatalogClient } from "./catalog-client"

export const metadata: Metadata = {
  title: "Catalogue, MovieCard",
  description: "Les 341 films de MovieCard, par genre, pays et époque",
}

export const revalidate = 600

export default async function CatalogPage() {
  const films = await getCatalogue()
  const countries = new Set(films.flatMap((f) => f.country))

  return (
    <Page>
      <PageTitle title="Catalogue">
        {films.length > 0 && (
          <p>
            {films.length} films de {countries.size} pays, numérotés du plus ancien au plus récent. Le numéro est celui
            de leur carte.
          </p>
        )}
      </PageTitle>
      {films.length === 0 ? (
        <Notice title="Le catalogue ne répond pas">
          <p>Rechargez la page dans quelques minutes.</p>
        </Notice>
      ) : (
        <CatalogClient
          films={films.map(({ id, number, title, original_title, year, director, genre, country, poster_url, imdb_rating }) => ({
            id, number, title, original_title, year, director, genre, country, poster_url, imdb_rating,
          }))}
        />
      )}
    </Page>
  )
}
