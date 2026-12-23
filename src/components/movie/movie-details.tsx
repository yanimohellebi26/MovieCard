import Link from "next/link"
import { Clapperboard, Star, Eye, Lightbulb, BookOpen, ArrowRight, Link2, User } from "lucide-react"
import type { Movie, UserMovie, PreWatchContext, FilmConnection } from "@/types"
import { formatRuntime } from "@/lib/utils/format"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"
import { movementLabel, movementSlug } from "@/lib/movements"
import { Accordion } from "@/components/ui/accordion"
import { AiNotice } from "@/components/ui/ai-notice"

const CONNECTION_LABELS: Record<string, string> = {
  inspired_by: "Inspiré par",
  remake_of: "Remake de",
  same_movement: "Même mouvement",
  spiritual_sequel: "Suite spirituelle de",
  response_to: "Réponse à",
  technique_pioneer: "Technique pionnière",
  thematic_link: "Lien thématique avec",
}

interface MovieDetailsProps {
  readonly movie: Movie
  readonly userMovie?: UserMovie | null
  readonly preWatchContext?: PreWatchContext | null
  readonly connections?: readonly { connection: FilmConnection; linkedMovie: Movie }[]
  readonly directorSlug?: string | null
  readonly journeyInfo?: readonly { slug: string; title_fr: string }[]
}

export function MovieDetails({ movie, userMovie, preWatchContext, connections, directorSlug, journeyInfo }: MovieDetailsProps) {
  const hasWatched = userMovie?.status === "watched"
  const movementHref = movementSlug(movie.movement)

  return (
    <div className="space-y-8">
      {/* Header with poster and info */}
      <div className="flex flex-col sm:flex-row gap-6">
        {/* Poster */}
        <div className="shrink-0 mx-auto sm:mx-0">
          <div className="w-[200px] aspect-[2/3] rounded-xl overflow-hidden shadow-lg shadow-black/30">
            {movie.poster_url ? (
              <img
                src={movie.poster_url}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[var(--card-bg)] flex items-center justify-center">
                <Clapperboard className="w-12 h-12 text-[var(--muted)]" />
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 space-y-3">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            {movie.title}
          </h1>

          {movie.original_title && movie.original_title !== movie.title && (
            <p className="text-[var(--muted)] italic">{movie.original_title}</p>
          )}

          <div className="flex flex-wrap gap-2 text-sm text-[var(--muted)]">
            <span>{movie.year}</span>
            <span className="text-[var(--card-border)]">·</span>
            <span>{joinLabels(movie.country, countryLabel)}</span>
            {movie.runtime && (
              <>
                <span className="text-[var(--card-border)]">·</span>
                <span>{formatRuntime(movie.runtime)}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {movie.genre.map((g) => (
              <span
                key={g}
                className="px-2 py-1 text-xs rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20"
              >
                {genreLabel(g)}
              </span>
            ))}
          </div>

          <p className="text-sm text-[var(--muted)]">
            Réalisé par{" "}
            {directorSlug ? (
              <Link href={`/directors/${directorSlug}`} className="text-[var(--accent)] font-medium hover:underline">
                {movie.director}
              </Link>
            ) : (
              <span className="text-[var(--foreground)] font-medium">{movie.director}</span>
            )}
          </p>

          {movie.main_cast && movie.main_cast.length > 0 && (
            <p className="text-sm text-[var(--muted)]">
              Avec{" "}
              <span className="text-[var(--foreground)]">
                {movie.main_cast.slice(0, 4).join(", ")}
              </span>
            </p>
          )}

          {movie.imdb_rating && (
            <div className="flex items-center gap-1">
              <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              <span className="text-lg font-semibold text-[var(--foreground)]">
                {String(movie.imdb_rating).replace(".", ",")}
              </span>
              <span className="text-sm text-[var(--muted)]">/10 IMDb</span>
            </div>
          )}

          {movie.movement && movementHref && (
            <Link
              href={`/movements/${movementHref}`}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 hover:bg-[var(--accent)]/20 transition-colors"
            >
              <BookOpen className="w-3 h-3" />
              {movementLabel(movie.movement)}
            </Link>
          )}

          {hasWatched && userMovie?.rating && (
            <div className="flex items-center gap-1 mt-2">
              <Star className="w-4 h-4 text-[var(--accent)] fill-[var(--accent)]" />
              <span className="text-sm font-medium text-[var(--foreground)]">
                Votre note : {userMovie.rating}/10
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Synopsis */}
      {movie.synopsis && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3">
            Synopsis
          </h2>
          <p lang="en" className="text-[var(--muted)] leading-relaxed">{movie.synopsis}</p>
          <p className="mt-2 text-xs text-[var(--muted)]">Résumé de TMDB, en anglais.</p>
        </section>
      )}

      {(movie.cultural_note || preWatchContext || movie.anecdotes_pre?.length > 0) && <AiNotice />}

      {/* Cultural note */}
      {movie.cultural_note && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3">
            Pourquoi ce film compte
          </h2>
          <p className="text-[var(--muted)] leading-relaxed whitespace-pre-line">
            {movie.cultural_note}
          </p>
        </section>
      )}

      {/* Anecdotes (pre-viewing) */}
      {movie.anecdotes_pre && movie.anecdotes_pre.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3">
            Anecdotes
          </h2>
          <Accordion
            items={movie.anecdotes_pre.map((anecdote, i) => ({
              id: `pre-${i}`,
              title: `Anecdote ${i + 1}`,
              content: (
                <p className="text-[var(--muted)] text-sm leading-relaxed">
                  {anecdote}
                </p>
              ),
            }))}
          />
        </section>
      )}

      {/* Pre-watch context */}
      {preWatchContext && (
        <section className="rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-5">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-[var(--accent)]" />
            Avant de regarder
          </h2>

          {preWatchContext.historical_context && (
            <div className="mb-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-1">Contexte historique</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{preWatchContext.historical_context}</p>
            </div>
          )}

          {preWatchContext.what_to_look_for?.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2 flex items-center gap-1">
                <Lightbulb className="w-4 h-4 text-[var(--accent)]" />
                À observer
              </h3>
              <ul className="space-y-1.5">
                {preWatchContext.what_to_look_for.map((item, i) => (
                  <li key={i} className="text-sm text-[var(--muted)] flex gap-2">
                    <span className="text-[var(--accent)] mt-0.5">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preWatchContext.viewing_tips?.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-2">Conseils de visionnage</h3>
              <ul className="space-y-1.5">
                {preWatchContext.viewing_tips.map((tip, i) => (
                  <li key={i} className="text-sm text-[var(--muted)] flex gap-2">
                    <span className="text-[var(--accent)] mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preWatchContext.fun_fact && (
            <div className="mt-3 pt-3 border-t border-[var(--accent)]/20">
              <p className="text-xs text-[var(--accent)] italic">
                Le saviez-vous ? {preWatchContext.fun_fact}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Influences */}
      {movie.influences && movie.influences.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3">
            Influences
          </h2>
          <div className="flex flex-wrap gap-2">
            {movie.influences.map((inf) => (
              <span
                key={inf}
                className="px-3 py-1 text-sm rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--muted)]"
              >
                {inf}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Film connections */}
      {connections && connections.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-[var(--accent)]" />
            Films liés
          </h2>
          <div className="space-y-2">
            {connections.map(({ connection, linkedMovie }) => (
              <Link
                key={connection.id}
                href={`/movie/${linkedMovie.id}`}
                className="group flex items-center justify-between p-3 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)]/30 transition-all"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                    {linkedMovie.title} ({linkedMovie.year})
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {CONNECTION_LABELS[connection.connection_type] ?? connection.connection_type}
                    {connection.description && ` — ${connection.description}`}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Journey membership */}
      {journeyInfo && journeyInfo.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--accent)]" />
            Fait partie de
          </h2>
          <div className="space-y-2">
            {journeyInfo.map((j) => (
              <Link
                key={j.slug}
                href={`/journeys/${j.slug}`}
                className="group flex items-center justify-between p-3 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)]/30 transition-all"
              >
                <span className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                  {j.title_fr}
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
