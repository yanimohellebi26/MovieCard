import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { getMovements } from "@/lib/supabase/queries/movements"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Frise, MovieCard",
  description: "Les 341 films du catalogue par décennie, avec les mouvements de chaque époque.",
}

/** "1959-1968", "1920s-1930s", "1998-present" → first and last decade. */
function decadesOf(period: string): readonly [number, number] {
  const years = (period.match(/\d{4}/g) ?? ["1920"]).map(Number)
  const last = /present|aujourd/.test(period) ? 2020 : (years.at(-1) ?? years[0])
  return [Math.floor(years[0] / 10) * 10, Math.floor(last / 10) * 10]
}

export default async function TimelinePage() {
  const supabase = await createClient()
  const [films, movements] = await Promise.all([getCatalogue(), getMovements(supabase).catch(() => [])])
  const decades = [...new Set(films.map((f) => Math.floor(f.year / 10) * 10))].sort((a, b) => a - b)
  const filmsOf = (decade: number) => films.filter((f) => Math.floor(f.year / 10) * 10 === decade)
  const most = Math.max(1, ...decades.map((d) => filmsOf(d).length))

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title="Frise">
          <p>Tout le catalogue, décennie par décennie, avec les mouvements de chaque époque.</p>
        </PageTitle>

        {films.length === 0 ? (
          <Notice title="Le catalogue ne répond pas">
            <p>Rechargez la page dans quelques minutes.</p>
          </Notice>
        ) : (
          <>
            <nav aria-label="Décennies" className="mb-16">
              <ol className="flex h-52 items-end gap-1 border-b border-rule sm:gap-3">
                {decades.map((decade) => (
                  <li key={decade} className="h-full min-w-0 flex-1">
                    <a href={`#annees-${decade}`} className="group flex h-full flex-col items-center justify-end">
                      <span className="text-sm text-muted">{filmsOf(decade).length}</span>
                      <span
                        className="mt-1 block w-full bg-paper transition-opacity group-hover:opacity-80"
                        style={{ height: `${(filmsOf(decade).length / most) * 72}%` }}
                      />
                      <span className="poster-type py-2 text-lg sm:text-2xl">{decade}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="space-y-16">
              {decades.map((decade) => {
                const active = movements.filter((m) => {
                  const [from, to] = decadesOf(m.period)
                  return from <= decade && decade <= to
                })
                return (
                  <section
                    key={decade}
                    id={`annees-${decade}`}
                    className="grid gap-x-10 gap-y-4 border-t border-rule pt-5 md:grid-cols-[12rem_1fr]"
                  >
                    <div>
                      <h2 className="poster-type text-5xl">
                        <span className="sr-only">Années </span>
                        {decade}
                      </h2>
                      {active.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm md:block md:space-y-1.5">
                          {active.map((m) => (
                            <li key={m.id}>
                              <Link href={`/movements/${m.slug}`} className="text-link">{m.name_fr}</Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <ol className="gap-x-10 sm:columns-2">
                      {filmsOf(decade).map((film) => (
                        <li key={film.id} className="break-inside-avoid">
                          <Link href={`/movie/${film.id}`} className="group grid grid-cols-[3rem_1fr] py-1.5">
                            <span className="text-muted">{film.year}</span>
                            <span>
                              <span data-titre className="group-hover:underline underline-offset-4">{film.title}</span>
                              <span className="block text-sm text-muted">{film.director}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </section>
                )
              })}
            </div>
          </>
        )}
      </Page>
    </>
  )
}
