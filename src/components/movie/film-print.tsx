import type { ReactNode } from "react"
import Link from "next/link"
import type { Movie } from "@/types"
import { tmdbImage } from "@/lib/tmdb/image"

interface FilmPrintProps {
  readonly film: Pick<Movie, "id" | "title" | "director" | "year" | "poster_url">
  readonly number?: number
  readonly note?: ReactNode
}

/** A whole poster with its white margin: how a film appears in every list. */
export function FilmPrint({ film, number, note }: FilmPrintProps) {
  return (
    <Link
      href={`/movie/${film.id}`}
      className="sheet group flex flex-col p-2 pb-3 transition-transform duration-200 hover:-translate-y-0.5 sm:p-2.5"
    >
      <span className="block aspect-[2/3] bg-card-bg">
        {film.poster_url && (
          <img
            src={tmdbImage(film.poster_url, "w342")}
            alt=""
            loading="lazy"
            className="size-full object-contain"
          />
        )}
      </span>
      <span className="mt-2.5 flex items-start justify-between gap-2">
        <span data-titre className="poster-type line-clamp-2 text-[1.3rem] leading-[1.05] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
          {film.title}
        </span>
        {number !== undefined && <span className="poster-type text-[1.3rem] leading-[1.05]">{number}</span>}
      </span>
      <span className="mt-1 text-xs leading-snug text-muted">
        {film.director}, {film.year}
      </span>
      {note && <span className="mt-1 text-xs font-semibold">{note}</span>}
    </Link>
  )
}

export function FilmGrid({ children }: { readonly children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">{children}</div>
}
