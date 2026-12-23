import Link from "next/link"
import { Part, Points, Side } from "@/components/layout/sheet"
import { AiNotice } from "@/components/ui/ai-notice"
import { movementLabel, movementSlug } from "@/lib/movements"
import type { FilmConnection, Movie, PreWatchContext } from "@/types"

const CONNECTION_LABELS: Record<string, string> = {
  inspired_by: "Inspiré par",
  remake_of: "Remake de",
  same_movement: "Même mouvement",
  spiritual_sequel: "Suite spirituelle de",
  response_to: "Réponse à",
  technique_pioneer: "Technique pionnière",
  thematic_link: "Lien thématique avec",
}

interface MovieDossierProps {
  readonly movie: Movie
  readonly preWatchContext: PreWatchContext | null
  readonly connections: readonly { readonly connection: FilmConnection; readonly linkedMovie: Movie }[]
  readonly journeys: readonly { readonly slug: string; readonly title_fr: string }[]
}

/** The press sheet of the film: what to know before the screening. */
export function MovieDossier({ movie, preWatchContext, connections, journeys }: MovieDossierProps) {
  const movementHref = movementSlug(movie.movement)
  const generated = Boolean(movie.cultural_note || preWatchContext || movie.anecdotes_pre?.length)
  const aside = Boolean(
    movie.main_cast?.length || movementHref || movie.influences?.length || connections.length || journeys.length
  )

  return (
    <div className="sheet mt-14 grid gap-x-14 gap-y-12 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="max-w-[42rem] space-y-10">
        {movie.cultural_note && (
          <Part title="Pourquoi ce film compte">
            <p className="whitespace-pre-line">{movie.cultural_note}</p>
          </Part>
        )}
        {preWatchContext?.historical_context && (
          <Part title="Avant la séance">
            <p>{preWatchContext.historical_context}</p>
          </Part>
        )}
        {preWatchContext && preWatchContext.what_to_look_for?.length > 0 && (
          <Part title="À observer">
            <Points items={preWatchContext.what_to_look_for} />
          </Part>
        )}
        {preWatchContext && preWatchContext.viewing_tips?.length > 0 && (
          <Part title="Pour bien le voir">
            <Points items={preWatchContext.viewing_tips} />
          </Part>
        )}
        {(movie.anecdotes_pre?.length > 0 || preWatchContext?.fun_fact) && (
          <Part title="Anecdotes">
            <Points items={[...(movie.anecdotes_pre ?? []), ...(preWatchContext?.fun_fact ? [preWatchContext.fun_fact] : [])]} />
          </Part>
        )}
        {generated && <AiNotice />}
        {movie.synopsis && (
          <Part title="Résumé">
            <p lang="en">{movie.synopsis}</p>
            <p className="mt-2 text-sm text-muted">Résumé de TMDB, en anglais.</p>
          </Part>
        )}
      </div>

      {aside && (
        <div className="space-y-8 text-[0.9375rem]">
          {movie.main_cast?.length > 0 && (
            <Side title="Avec">
              <ul className="space-y-1" data-titre>
                {movie.main_cast.slice(0, 6).map((name) => <li key={name}>{name}</li>)}
              </ul>
            </Side>
          )}
          {movie.movement && movementHref && (
            <Side title="Mouvement">
              <Link href={`/movements/${movementHref}`} className="text-link">{movementLabel(movie.movement)}</Link>
            </Side>
          )}
          {movie.influences?.length > 0 && (
            <Side title="Influences">
              <ul className="space-y-1">{movie.influences.map((name) => <li key={name}>{name}</li>)}</ul>
            </Side>
          )}
          {connections.length > 0 && (
            <Side title="Films liés">
              <ul className="space-y-4">
                {connections.map(({ connection, linkedMovie }) => (
                  <li key={connection.id}>
                    <span className="block text-sm text-muted">
                      {CONNECTION_LABELS[connection.connection_type] ?? "En lien avec"}
                    </span>
                    <Link href={`/movie/${linkedMovie.id}`} className="text-link" data-titre>
                      {linkedMovie.title}
                    </Link>
                    , {linkedMovie.year}
                    {connection.description && (
                      <span className="mt-1 block text-sm leading-relaxed text-muted">{connection.description}</span>
                    )}
                  </li>
                ))}
              </ul>
            </Side>
          )}
          {journeys.length > 0 && (
            <Side title="Dans les parcours">
              <ul className="space-y-1.5">
                {journeys.map((j) => (
                  <li key={j.slug}>
                    <Link href={`/journeys/${j.slug}`} className="text-link">{j.title_fr}</Link>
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
