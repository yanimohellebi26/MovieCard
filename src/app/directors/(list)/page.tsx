import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { joinLabels, nationalityLabel } from "@/lib/labels"
import { getDirectors } from "@/lib/supabase/queries/directors"
import { createClient } from "@/lib/supabase/server"
import type { Director } from "@/types"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Réalisateurs, MovieCard", "Directors, MovieCard"),
    description: t(
      "Les cinéastes du catalogue : style, thèmes et films",
      "The directors of the catalog: style, themes and films"
    ),
  }
}

const initial = (name: string) => name.normalize("NFD").charAt(0).toUpperCase()

export default async function DirectorsPage() {
  const supabase = await createClient()
  const [{ lang, t }, directors, films] = await Promise.all([getLanguage(), getDirectors(supabase).catch(() => [] as Director[]), getCatalogue()])

  const sorted = directors.toSorted((a, b) => a.name.localeCompare(b.name, "fr"))
  const letters = [...new Set(sorted.map((d) => initial(d.name)))]
  const filmCount = (name: string) => films.filter((f) => f.director === name).length

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t("Réalisateurs", "Directors")}>
          {directors.length > 0 && (
            <p>
              {t(
                `Les ${directors.length} cinéastes du catalogue, dans l'ordre des prénoms, avec leur nombre de films.`,
                `The ${directors.length} directors of the catalog, by first name, with their number of films.`
              )}
            </p>
          )}
        </PageTitle>
        {directors.length === 0 ? (
          <Notice title={t("Réalisateurs indisponibles", "Directors unavailable")}>
            <p>
              {t(
                "La base ne répond pas pour l'instant. Rechargez la page dans quelques minutes.",
                "The database is not responding right now. Reload the page in a few minutes."
              )}
            </p>
          </Notice>
        ) : (
          <div className="gap-x-12 sm:columns-2 lg:columns-3">
            {letters.map((letter) => (
              <section key={letter} className="mb-8">
                <h2 className="poster-type mb-1 break-after-avoid text-4xl text-muted">{letter}</h2>
                <ul>
                  {sorted
                    .filter((d) => initial(d.name) === letter)
                    .map((d) => (
                      <li key={d.id} className="break-inside-avoid border-t border-rule">
                        <Link href={`/directors/${d.slug}`} className="group flex justify-between gap-4 py-2.5">
                          <span>
                            <span data-titre className="block font-semibold group-hover:underline underline-offset-4">{d.name}</span>
                            <span className="block text-sm text-muted">{joinLabels(d.nationality, nationalityLabel, lang)}</span>
                          </span>
                          {filmCount(d.name) > 0 && <span className="poster-type text-xl text-muted">{filmCount(d.name)}</span>}
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Page>
    </>
  )
}
