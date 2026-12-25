import Link from "next/link"
import { notFound } from "next/navigation"
import { SeenCount, StepState } from "@/components/journal/seen"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { FrenchNote } from "@/components/ui/french-note"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { DIFFICULTY_LABELS } from "@/lib/labels"
import { getAccount } from "@/lib/supabase/account"
import { getJourneyBySlug, getJourneySteps } from "@/lib/supabase/queries/journeys"
import { getUserMovies } from "@/lib/supabase/queries/user-movies"
import { createClient } from "@/lib/supabase/server"
import { tmdbImage } from "@/lib/tmdb/image"
import { formatRuntime } from "@/lib/utils/format"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const [{ t }, { slug }] = await Promise.all([getLanguage(), params])
  const journey = await getJourneyBySlug(await createClient(), slug).catch(() => null)
  if (!journey) return { title: t("Parcours introuvable, MovieCard", "Journey not found, MovieCard") }
  return {
    title: `${t(journey.title_fr, journey.title)}, MovieCard`,
    description: t(journey.description.slice(0, 160), `${journey.title}: films to watch in order`),
  }
}

export default async function JourneyDetailPage({ params }: Props) {
  const [{ lang, t }, { slug }, { supabase, account }] = await Promise.all([getLanguage(), params, getAccount()])
  const journey = await getJourneyBySlug(supabase, slug).catch(() => null)
  if (!journey) notFound()

  const [steps, films] = await Promise.all([getJourneySteps(supabase, journey.id), getCatalogue()])
  const filmById = new Map(films.map((f) => [f.id, f]))
  const seen = {
    accountSeen: account ? (await getUserMovies(supabase, account.id, "watched")).map((um) => um.movie_id) : null,
    filmIds: steps.map((s) => s.movie_id),
  }

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t(journey.title_fr, journey.title)}>
          <p lang="fr">{journey.description}</p>
          <p className="mt-3 text-sm text-foreground">
            {t<string>(DIFFICULTY_LABELS[journey.difficulty][0], DIFFICULTY_LABELS[journey.difficulty][1])}, {steps.length} films
            {journey.estimated_hours
              ? t(`, environ ${journey.estimated_hours} h`, `, about ${journey.estimated_hours} hours`)
              : ""}
            .<SeenCount {...seen} />
          </p>
          <div className="mt-4">
            <FrenchNote question={`Tell me about these films in order: ${journey.title}. What links them?`}>
              The notes before each film are in French for now.
            </FrenchNote>
          </div>
        </PageTitle>

        <ol className="max-w-4xl">
          {steps.map((step, i) => {
            const film = filmById.get(step.movie_id)
            if (!film) return null
            return (
              <li key={step.id} className="border-t border-rule py-7">
                {step.transition_text && i > 0 && (
                  <p lang="fr" className="mb-5 max-w-2xl leading-relaxed text-muted">{step.transition_text}</p>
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
                      {film.runtime ? `, ${formatRuntime(film.runtime, lang)}` : ""}
                      <StepState {...seen} filmId={film.id} />
                    </p>
                    {step.intro_text && <p lang="fr" className="mt-3 max-w-xl leading-relaxed">{step.intro_text}</p>}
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
