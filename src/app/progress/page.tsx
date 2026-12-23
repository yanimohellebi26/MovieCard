import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { BadgeGallery } from "@/components/progress/badge-gallery"
import { Bars, type BarRow } from "@/components/progress/bars"
import { buttonClass } from "@/components/ui/button"
import { countryLabel, genreLabel } from "@/lib/labels"
import { calculateCinephileScore } from "@/lib/score/calculator"
import { collectionPercent } from "@/lib/score/collection"
import { getAchievements } from "@/lib/supabase/queries/achievements"
import { countUserCards } from "@/lib/supabase/queries/cards"
import { countMovies } from "@/lib/supabase/queries/movies"
import { getCurrentStreak } from "@/lib/supabase/queries/streaks"
import {
  countUserMoviesByCountry, countUserMoviesByGenre, getTotalWatchedRuntime, getUserMovies,
} from "@/lib/supabase/queries/user-movies"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Ma progression, MovieCard" }

/** Points needed for each of the eight levels. */
const LEVELS = [0, 11, 26, 41, 56, 71, 86, 96]

const topRows = (counts: Record<string, number>, label: (v: string) => string, size = 8): BarRow[] =>
  Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || label(a[0]).localeCompare(label(b[0]), "fr"))
    .slice(0, size)
    .map(([key, value]) => ({ label: label(key), value }))

export default async function ProgressPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login?redirect=/progress")

  const [streak, watched, genres, countries, achievements, cards, runtime, score, catalogueSize] = await Promise.all([
    getCurrentStreak(supabase, user.id),
    getUserMovies(supabase, user.id, "watched"),
    countUserMoviesByGenre(supabase, user.id),
    countUserMoviesByCountry(supabase, user.id),
    getAchievements(supabase, user.id),
    countUserCards(supabase, user.id),
    getTotalWatchedRuntime(supabase, user.id),
    calculateCinephileScore(supabase, user.id),
    countMovies(supabase),
  ])

  const ratings = watched.flatMap((um) => (um.rating ? [um.rating] : []))
  const average = ratings.length > 0 ? ratings.reduce((s, r) => s + r, 0) / ratings.length : null

  const facts: readonly [string, string][] = [
    ["Films vus", String(watched.length)],
    ["Heures de cinéma", String(Math.round(runtime / 60))],
    ["Note moyenne", average === null ? "aucune" : `${average.toFixed(1).replace(".", ",")} sur 10`],
    ["Cartes", `${cards} sur ${catalogueSize} (${collectionPercent(cards, catalogueSize)} %)`],
    ["Semaines de suite", streak ? `${streak.current_weekly}, record ${streak.best_weekly}` : "0"],
  ]

  const points: readonly BarRow[] = (
    [
      ["Films vus", score.filmsWatchedScore, 30],
      ["Mouvements", score.movementCoverage, 20],
      ["Pays", score.countryDiversity, 15],
      ["Époques", score.eraCoverage, 15],
      ["Réalisateurs", score.directorDepth, 10],
      ["Parcours", score.journeyCompletion, 10],
    ] as const
  ).map(([label, value, max]) => ({ label, value, max, text: `${value} / ${max}` }))

  return (
    <>
      <SectionNav of="collection" />
      <Page>
        <PageTitle title="Ma progression" />
        {watched.length === 0 ? (
          <Notice title="Aucun film vu pour l'instant">
            <p>Le score, les genres et les pays se remplissent à partir du premier film.</p>
            <Link href="/" className={buttonClass("primary", "mt-6")}>Voir le film de ce soir</Link>
          </Notice>
        ) : (
          <div className="sheet space-y-12 p-6 sm:p-10">
            <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
              <section>
                <h2 className="poster-type text-3xl">{score.titleFr}</h2>
                <p className="poster-type mt-2 text-[6.5rem] leading-[0.85]">
                  {score.total}
                  <span className="text-4xl text-muted"> / 100</span>
                </p>
                <p className="mb-6 mt-4 text-[0.9375rem] text-muted">
                  Niveau {score.level} sur 8
                  {score.level < 8 ? `, le suivant à ${LEVELS[score.level]} points` : ""}
                </p>
                <Bars rows={points} />
              </section>
              <dl className="self-end">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-4 border-t border-rule py-3 last:border-b">
                    <dt className="text-muted">{label}</dt>
                    <dd className="poster-type text-2xl">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
              <section>
                <h2 className="poster-type mb-4 text-3xl">Genres les plus vus</h2>
                <Bars rows={topRows(genres, genreLabel)} />
              </section>
              <section>
                <h2 className="poster-type mb-4 text-3xl">Pays les plus vus</h2>
                <Bars rows={topRows(countries, countryLabel)} />
              </section>
            </div>

            <BadgeGallery achievements={achievements} />
          </div>
        )}
      </Page>
    </>
  )
}
