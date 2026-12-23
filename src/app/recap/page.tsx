import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { FilmPrint } from "@/components/movie/film-print"
import { buttonClass } from "@/components/ui/button"
import { getMoviesByIds } from "@/lib/supabase/queries/movies"
import { getUserMovies } from "@/lib/supabase/queries/user-movies"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Mon année, MovieCard",
  description: "Vos films de l'année, mois par mois.",
}

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
]

/** The usual French abbreviations: a plain cut would give "avri" and "déce". */
const SHORT_MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]

export default async function RecapPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login?redirect=/recap")

  const year = new Date().getFullYear()
  const seen = (await getUserMovies(supabase, user.id, "watched")).filter(
    (um) => um.watched_at && new Date(um.watched_at).getFullYear() === year
  )

  if (seen.length === 0) {
    return (
      <>
        <SectionNav of="collection" />
        <Page>
          <PageTitle title={`Mon année ${year}`} />
          <Notice title="Aucun film vu cette année">
            <p>Le premier film que vous marquerez comme vu ouvrira cette page.</p>
            <Link href="/" className={buttonClass("primary", "mt-6")}>Voir le film de ce soir</Link>
          </Notice>
        </Page>
      </>
    )
  }

  const movies = await getMoviesByIds(supabase, seen.map((um) => um.movie_id))
  const hours = Math.round(movies.reduce((sum, m) => sum + (m.runtime ?? 0), 0) / 60)
  const countries = new Set(movies.flatMap((m) => m.country ?? []))

  const directors = new Map<string, number>()
  for (const { director } of movies) directors.set(director, (directors.get(director) ?? 0) + 1)
  const [favourite, favouriteCount] = [...directors].sort((a, b) => b[1] - a[1])[0] ?? ["", 0]

  const best = seen.reduce((a, b) => ((b.rating ?? 0) > (a.rating ?? 0) ? b : a))
  const bestFilm = best.rating ? movies.find((m) => m.id === best.movie_id) : undefined

  const byMonth = MONTHS.map((_, i) => seen.filter((um) => new Date(um.watched_at!).getMonth() === i).length)
  const most = Math.max(...byMonth)

  return (
    <>
      <SectionNav of="collection" />
      <Page>
        <PageTitle title={`Mon année ${year}`}>
          <p>
            {seen.length} {seen.length > 1 ? "films" : "film"}, {hours} heures de cinéma, {countries.size} pays.
            {favouriteCount > 1 && ` Cinéaste le plus vu : ${favourite}, ${favouriteCount} films.`}
          </p>
        </PageTitle>
        <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[1fr_15rem]">
          <section className="sheet p-6 sm:p-10">
            <h2 className="poster-type text-3xl">Films vus par mois</h2>
            <ol className="mt-6 flex h-64 items-end gap-1 sm:gap-3">
              {MONTHS.map((month, i) => (
                <li key={month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <span className="text-sm">{byMonth[i] || ""}</span>
                  <span className="mt-1 block w-full bg-foreground" style={{ height: `${(byMonth[i] / most) * 76}%` }} />
                  <span className="w-full border-t border-foreground pt-2 text-center text-sm text-muted">
                    <span className="sr-only">{month}, {byMonth[i]} films</span>
                    <span aria-hidden="true" className="sm:hidden">{month.charAt(0).toUpperCase()}</span>
                    <span aria-hidden="true" className="hidden sm:inline">{SHORT_MONTHS[i]}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          {bestFilm && (
            <section>
              <h2 className="poster-type mb-4 text-3xl">Le mieux noté</h2>
              <div className="max-w-60">
                <FilmPrint film={bestFilm} note={`Votre note : ${best.rating} sur 10`} />
              </div>
            </section>
          )}
        </div>
      </Page>
    </>
  )
}
