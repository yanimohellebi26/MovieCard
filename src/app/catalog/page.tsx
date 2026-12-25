import type { Metadata } from "next"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { CatalogClient } from "./catalog-client"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Catalogue, MovieCard", "Catalog, MovieCard"),
    description: t("Les 341 films de MovieCard, par genre, pays et époque", "The 341 films of MovieCard, by genre, country and decade"),
  }
}

export default async function CatalogPage() {
  const [{ t }, films] = await Promise.all([getLanguage(), getCatalogue()])
  const countries = new Set(films.flatMap((f) => f.country))

  return (
    <Page>
      <PageTitle title={t("Catalogue", "Catalog")}>
        {films.length > 0 && (
          <p>
            {t(
              `${films.length} films de ${countries.size} pays, numérotés du plus ancien au plus récent. Le numéro est celui de leur carte.`,
              `${films.length} films from ${countries.size} countries, numbered from the oldest to the newest. The number is the one on their card.`
            )}
          </p>
        )}
      </PageTitle>
      {films.length === 0 ? (
        <Notice title={t("Le catalogue ne répond pas", "The catalog is not responding")}>
          <p>{t("Rechargez la page dans quelques minutes.", "Reload the page in a few minutes.")}</p>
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
