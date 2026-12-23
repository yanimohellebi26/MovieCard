import Link from "next/link"
import { notFound } from "next/navigation"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { DIFFICULTY_LABELS } from "@/lib/labels"
import { getJourneyBySlug, getJourneySteps } from "@/lib/supabase/queries/journeys"
import { createClient } from "@/lib/supabase/server"
import { tmdbImage } from "@/lib/tmdb/image"
import { formatRuntime } from "@/lib/utils/format"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const journey = await getJourneyBySlug(await createClient(), slug).catch(() => null)
  if (!journey) return { title: "Parcours introuvable, MovieCard" }
  return { title: `${journey.title_fr}, MovieCard`, description: journey.description.slice(0, 160) }
}

export default async function JourneyDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()
  const journey = await getJourneyBySlug(supabase, slug).catch(() => null)
  if (!journey) notFound()

  const [steps, films, { data: auth }] = await Promise.all([
    getJourneySteps(supabase, journey.id),
    getCatalogue(),
    supabase.auth.getUser(),
  ])
  const filmById = new Map(films.map((f) => [f.id, f]))

  const { data: seen } = auth.user
    ? await supabase
        .from("user_movies")
        .select("movie_id")
        .eq("user_id", auth.user.id)
        .eq("status", "watched")
        .in("movie_id", steps.map((s) => s.movie_id))
    : { data: null }
  const watched = new Set((seen ?? []).map((row) => row.movie_id as string))
  const next = steps.find((s) => !watched.has(s.movie_id))

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={journey.title_fr}>
          <p>{journey.description}</p>
          <p className="mt-3 text-sm text-foreground">
            {DIFFICULTY_LABELS[journey.difficulty]}, {steps.length} films
            {journey.estimated_hours ? `, environ ${journey.estimated_hours} h` : ""}
            {auth.user ? `. Vous en avez vu ${watched.size}.` : ""}
          </p>
        </PageTitle>

        <ol className="max-w-4xl">
          {steps.map((step, i) => {
            const film = filmById.get(step.movie_id)
            if (!film) return null
            return (
              <li key={step.id} className="border-t border-rule py-7">
                {step.transition_text && i > 0 && (
                  <p className="mb-5 max-w-2xl leading-relaxed text-muted">{step.transition_text}</p>
                )}
                <div className="grid grid-cols-[5.5rem_1fr] gap-x-5 sm:grid-cols-[3rem_8rem_1fr] sm:gap-x-7">
                  <span className="poster-type hidden text-5xl text-muted sm:block">{i + 1}</span>
                  <Link href={`/movie/${film.id}`} className="sheet block self-start p-1.5" tabIndex={-1} aria-hidden="true">
                    {film.poster_url && (
                      <img src={tmdbImage(film.poster_url, "w342")} alt="" loading="lazy" className="aspect-[2/3] w-full object-contain" />
                    )}
                  </Link>
                  <div>
                    <h2 data-titre className="poster-type text-3xl">
                      <Link href={`/movie/${film.id}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">
                        {film.title}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-sm text-muted">
                      {film.director}, {film.year}
                      {film.runtime ? `, ${formatRuntime(film.runtime)}` : ""}
                      {auth.user && watched.has(film.id) && <span className="font-semibold text-foreground">, vu</span>}
                      {auth.user && next?.id === step.id && (
                        <span className="font-semibold text-foreground">, le prochain à voir</span>
                      )}
                    </p>
                    {step.intro_text && <p className="mt-3 max-w-xl leading-relaxed">{step.intro_text}</p>}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </Page>
    </>
  )
}
