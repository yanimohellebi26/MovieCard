import Link from "next/link"
import { Part, Points, Side } from "@/components/layout/sheet"
import { AiNotice } from "@/components/ui/ai-notice"
import { FrenchNote } from "@/components/ui/french-note"
import { withAccents } from "@/lib/accents"
import { getLanguage } from "@/lib/i18n/server"
import { movementLabel, movementSlug } from "@/lib/movements"
import type { FilmConnection, Movie, PreWatchContext } from "@/types"

/** In French, then in English. */
const CONNECTION_LABELS: Readonly<Record<string, readonly [string, string]>> = {
  inspired_by: ["Inspiré par", "Inspired by"],
  remake_of: ["Remake de", "Remake of"],
  same_movement: ["Même mouvement", "Same movement"],
  spiritual_sequel: ["Suite spirituelle de", "Spiritual sequel to"],
  response_to: ["Réponse à", "Response to"],
  technique_pioneer: ["Technique pionnière", "Pioneering technique"],
  thematic_link: ["Lien thématique avec", "Thematic link with"],
}

interface MovieDossierProps {
  readonly movie: Movie
  readonly preWatchContext: PreWatchContext | null
  readonly connections: readonly { readonly connection: FilmConnection; readonly linkedMovie: Movie }[]
  readonly journeys: readonly { readonly slug: string; readonly title: string; readonly title_fr: string }[]
}

/** The press sheet of the film: what to know before the screening. */
export async function MovieDossier({ movie, preWatchContext, connections, journeys }: MovieDossierProps) {
  const { lang, t } = await getLanguage()
  const movementHref = movementSlug(movie.movement)
  const anecdotes = [...(movie.anecdotes_pre ?? []), ...(preWatchContext?.fun_fact ? [preWatchContext.fun_fact] : [])]
  const generated = Boolean(movie.cultural_note || preWatchContext || movie.anecdotes_pre?.length)
  const aside = Boolean(
    movie.main_cast?.length || movementHref || movie.influences?.length || connections.length || journeys.length
  )

  const synopsis = movie.synopsis && (
    <Part title={t("Résumé", "Synopsis")}>
      <p lang="en">{movie.synopsis}</p>
      <p className="mt-2 text-sm text-muted">{t("Résumé de TMDB, en anglais.", "Synopsis from TMDB.")}</p>
    </Part>
  )

  return (
    <div className="sheet mt-14 grid gap-x-14 gap-y-12 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="max-w-[42rem] space-y-10">
        {/* The synopsis is the one long text in English: it comes first for English readers. */}
        {lang === "en" && synopsis}
        {generated && (
          <FrenchNote question={`Why does ${movie.title} (${movie.year}) matter, and what should I look for in it?`}>
            The notes below are in French for now.
          </FrenchNote>
        )}
        {movie.cultural_note && (
          <Part title={t("Pourquoi ce film compte", "Why this film matters")}>
            <p lang="fr" className="whitespace-pre-line">{movie.cultural_note}</p>
          </Part>
        )}
        {preWatchContext?.historical_context && (
          <Part title={t("Avant la séance", "Before you watch")}>
            <p lang="fr">{preWatchContext.historical_context}</p>
          </Part>
        )}
        {preWatchContext && preWatchContext.what_to_look_for?.length > 0 && (
          <Part title={t("À observer", "What to look for")}>
            <Points lang="fr" items={preWatchContext.what_to_look_for} />
          </Part>
        )}
        {preWatchContext && preWatchContext.viewing_tips?.length > 0 && (
          <Part title={t("Pour bien le voir", "How to watch it")}>
            <Points lang="fr" items={preWatchContext.viewing_tips} />
          </Part>
        )}
        {anecdotes.length > 0 && (
          <Part title={t("Anecdotes", "Trivia")}>
            <Points lang="fr" items={anecdotes} />
          </Part>
        )}
        {generated && <AiNotice />}
        {lang === "fr" && synopsis}
      </div>

      {aside && (
        <div className="space-y-8 text-[0.9375rem]">
          {movie.main_cast?.length > 0 && (
            <Side title={t("Avec", "Cast")}>
              <ul className="space-y-1" data-titre>
                {movie.main_cast.slice(0, 6).map((name) => <li key={name}>{name}</li>)}
              </ul>
            </Side>
          )}
          {movie.movement && movementHref && (
            <Side title={t("Mouvement", "Movement")}>
              <Link href={`/movements/${movementHref}`} className="text-link">{movementLabel(movie.movement, lang)}</Link>
            </Side>
          )}
          {movie.influences?.length > 0 && (
            <Side title="Influences">
              <ul lang="fr" className="space-y-1">{movie.influences.map((name) => <li key={name}>{name}</li>)}</ul>
            </Side>
          )}
          {connections.length > 0 && (
            <Side title={t("Films liés", "Related films")}>
              <ul className="space-y-4">
                {connections.map(({ connection, linkedMovie }) => {
                  const [fr, en] = CONNECTION_LABELS[connection.connection_type] ?? ["En lien avec", "Linked to"]
                  return (
                    <li key={connection.id}>
                      <span className="block text-sm text-muted">{t(fr, en)}</span>
                      <Link href={`/movie/${linkedMovie.id}`} className="text-link" data-titre>
                        {linkedMovie.title}
                      </Link>
                      , {linkedMovie.year}
                      {connection.description && (
                        <span lang="fr" className="mt-1 block text-sm leading-relaxed text-muted">{connection.description}</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Side>
          )}
          {journeys.length > 0 && (
            <Side title={t("Dans les parcours", "In these journeys")}>
              <ul className="space-y-1.5">
                {journeys.map((j) => (
                  <li key={j.slug}>
                    <Link href={`/journeys/${j.slug}`} className="text-link">{t(withAccents(j.title_fr), j.title)}</Link>
                  </li>
                ))}
              </ul>
            </Side>
          )}
        </div>
      )}
    </div>
  )
}
