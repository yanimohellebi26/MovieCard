"use client"

import type { CSSProperties } from "react"
import type { Movie, Rarity } from "@/types"
import { cardDesign, PRINT_LABELS } from "@/lib/card-engine/design"
import { useLanguage } from "@/lib/i18n/client"
import { tmdbImage } from "@/lib/tmdb/image"
import { cn } from "@/lib/utils/cn"

export type CardFilm = Pick<Movie, "title" | "director" | "year" | "poster_url" | "backdrop_url">

interface LobbyCardProps {
  readonly film: CardFilm
  readonly seed: number
  readonly rarity: Rarity
  /** Number of the film in the catalogue, and size of the catalogue. */
  readonly number?: number
  readonly total?: number
  /** Which card this is among all those ever printed. */
  readonly serial?: number
  readonly large?: boolean
  /** Plays the print coming up in its tray, then the four pins. */
  readonly developing?: boolean
  readonly className?: string
}

const PIN_CORNERS = [
  "left-[1.1cqw] top-[1.1cqw]",
  "right-[1.1cqw] top-[1.1cqw]",
  "bottom-[1.1cqw] right-[1.1cqw]",
  "bottom-[1.1cqw] left-[1.1cqw]",
]

/**
 * A lobby card: white margin, whole poster, still of the film, title and number printed
 * in the bottom margin. Text never sits on a picture.
 */
export function LobbyCard({
  film, seed, rarity, number, total, serial, large = false, developing = false, className,
}: LobbyCardProps) {
  const { lang, t } = useLanguage()
  const design = cardDesign(seed, rarity)
  const posterUrl = film.poster_url && tmdbImage(film.poster_url, large ? "w500" : "w342")
  const stillUrl = film.backdrop_url && tmdbImage(film.backdrop_url, large ? "w1280" : "w780")
  const tinted = design.print.startsWith("hand-tinted")

  // Without a still, the poster stands next to its own title.
  const composition =
    !stillUrl && (design.composition === "poster-inset" || design.composition === "poster-centre")
      ? "poster-left"
      : design.composition

  const still = (position: string, key: string) =>
    stillUrl ? (
      <div key={key} className="lobby-still">
        <img src={stillUrl} alt="" loading={large ? "eager" : "lazy"} style={{ objectPosition: position }} />
      </div>
    ) : (
      <div key={key} className="lobby-still flex items-center p-[4cqw]">
        <p className="poster-type text-balance text-[9cqw]">{film.title}</p>
      </div>
    )
  const posterImage = posterUrl ? (
    <img src={posterUrl} alt={t(`Affiche de ${film.title}`, `Poster of ${film.title}`)} loading={large ? "eager" : "lazy"} />
  ) : null
  const poster = (
    <div key="poster" className="lobby-poster">
      {posterImage}
    </div>
  )
  const focus = `${design.stillFocus}% 50%`

  return (
    <article
      className={cn("lobby-card", developing && "lobby-developing pinning", className)}
      style={
        {
          "--card-paper": design.paper,
          "--card-ink": design.ink,
          "--card-ink-detail": design.inkDetail,
        } as CSSProperties
      }
    >
      {PIN_CORNERS.map((corner, i) => (
        <span key={corner} className={cn("pin", corner)} style={{ "--p": i } as CSSProperties} aria-hidden="true" />
      ))}

      <div className="lobby-picture" data-print={design.print}>
        {composition === "poster-left" && [poster, still(focus, "still")]}
        {composition === "poster-right" && [still(focus, "still"), poster]}
        {composition === "poster-centre" && [still("0% 50%", "left"), poster, still("100% 50%", "right")]}
        {composition === "poster-inset" && (
          <>
            {still(focus, "still")}
            <div className="lobby-inset">{posterImage}</div>
          </>
        )}
        {tinted && (
          <div
            className="lobby-tint"
            style={{
              backgroundImage: design.tints
                .map((t) => `radial-gradient(circle at ${t.x}% ${t.y}%, ${t.colour} 0 18%, ${t.colour}00 58%)`)
                .join(", "),
            }}
          />
        )}
      </div>

      <div className="lobby-margin">
        <div className="flex items-baseline justify-between gap-[3cqw]">
          <p
            className="poster-type min-w-0 truncate pt-[0.08em]"
            style={{ fontSize: film.title.length > 34 ? "max(15px, 4.4cqw)" : "max(17px, 6cqw)" }}
            title={film.title}
          >
            {film.title}
          </p>
          {number !== undefined && total !== undefined && (
            <p className="poster-type shrink-0 whitespace-nowrap" style={{ fontSize: "max(17px, 6cqw)" }}>
              {number} / {total}
            </p>
          )}
        </div>
        <div className="lobby-detail flex justify-between gap-[3cqw]">
          <p className="min-w-0 truncate">
            {film.director}, {film.year}
          </p>
          <p className="shrink-0">
            {PRINT_LABELS[lang][rarity]}
            {serial !== undefined && <span className="lobby-proof">{t(`, épreuve n° ${serial}`, `, print no. ${serial}`)}</span>}
          </p>
        </div>
      </div>
    </article>
  )
}
