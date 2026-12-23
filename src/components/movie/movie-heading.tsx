import Link from "next/link"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"
import { formatRuntime } from "@/lib/utils/format"
import type { Movie } from "@/types"

interface MovieHeadingProps {
  readonly movie: Movie
  readonly directorSlug: string | null
  readonly userRating: number | null
}

export function MovieHeading({ movie, directorSlug, userRating }: MovieHeadingProps) {
  const rows: readonly [string, string | null][] = [
    ["Genre", joinLabels(movie.genre, genreLabel)],
    ["Pays", joinLabels(movie.country, countryLabel)],
    ["Durée", movie.runtime ? formatRuntime(movie.runtime) : null],
    ["Note IMDb", movie.imdb_rating ? `${String(movie.imdb_rating).replace(".", ",")} sur 10` : null],
    ["Votre note", userRating ? `${userRating} sur 10` : null],
  ]

  return (
    <>
      <h1 data-titre className="poster-type text-balance text-5xl sm:text-6xl">{movie.title}</h1>
      {movie.original_title && movie.original_title !== movie.title && (
        <p data-titre className="mt-2 text-muted">{movie.original_title}</p>
      )}
      <p className="mt-3 text-lg">
        {directorSlug ? (
          <Link href={`/directors/${directorSlug}`} className="text-link">{movie.director}</Link>
        ) : (
          movie.director
        )}
        , {movie.year}
      </p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[0.9375rem]">
        {rows.map(([label, value]) =>
          value ? (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ) : null
        )}
      </dl>
    </>
  )
}
