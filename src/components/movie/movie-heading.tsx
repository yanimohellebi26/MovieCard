import Link from "next/link"
import { getLanguage } from "@/lib/i18n/server"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"
import { formatMark, formatRuntime } from "@/lib/utils/format"
import type { Movie } from "@/types"

interface MovieHeadingProps {
  readonly movie: Movie
  readonly directorSlug: string | null
}

export async function MovieHeading({ movie, directorSlug }: MovieHeadingProps) {
  const { lang, t } = await getLanguage()
  const rows: readonly [string, string | null][] = [
    ["Genre", joinLabels(movie.genre, genreLabel, lang)],
    [t("Pays", "Country"), joinLabels(movie.country, countryLabel, lang)],
    [t("Durée", "Length"), movie.runtime ? formatRuntime(movie.runtime, lang) : null],
    [
      t("Note IMDb", "IMDb rating"),
      movie.imdb_rating ? t(`${formatMark(movie.imdb_rating, lang)} sur 10`, `${formatMark(movie.imdb_rating, lang)} out of 10`) : null,
    ],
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
