import { Clapperboard, Star } from "lucide-react"
import type { Movie, UserMovie } from "@/types"
import { formatRuntime } from "@/lib/utils/format"
import { Accordion } from "@/components/ui/accordion"

interface MovieDetailsProps {
  readonly movie: Movie
  readonly userMovie?: UserMovie | null
}

export function MovieDetails({ movie, userMovie }: MovieDetailsProps) {
  const hasWatched = userMovie?.status === "watched"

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
            <span>{movie.country.join(", ")}</span>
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
                {g}
              </span>
            ))}
          </div>

          <p className="text-sm text-[var(--muted)]">
            Directed by{" "}
            <span className="text-[var(--foreground)] font-medium">
              {movie.director}
            </span>
          </p>

          {movie.main_cast && movie.main_cast.length > 0 && (
            <p className="text-sm text-[var(--muted)]">
              Starring{" "}
              <span className="text-[var(--foreground)]">
                {movie.main_cast.slice(0, 4).join(", ")}
              </span>
            </p>
          )}

          {movie.imdb_rating && (
            <div className="flex items-center gap-1">
              <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              <span className="text-lg font-semibold text-[var(--foreground)]">
                {movie.imdb_rating}
              </span>
              <span className="text-sm text-[var(--muted)]">/10 IMDb</span>
            </div>
          )}

          {movie.movement && (
            <p className="text-xs text-[var(--muted)]">
              Movement:{" "}
              <span className="text-[var(--foreground)]">{movie.movement}</span>
            </p>
          )}

          {hasWatched && userMovie?.rating && (
            <div className="flex items-center gap-1 mt-2">
              <Star className="w-4 h-4 text-[var(--accent)] fill-[var(--accent)]" />
              <span className="text-sm font-medium text-[var(--foreground)]">
                Your rating: {userMovie.rating}/10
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
          <p className="text-[var(--muted)] leading-relaxed">{movie.synopsis}</p>
        </section>
      )}

      {/* Cultural note */}
      {movie.cultural_note && (
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-3">
            Why this film matters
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
    </div>
  )
}
