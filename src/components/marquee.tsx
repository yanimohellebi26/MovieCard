import type { CSSProperties } from "react"
import { marqueeRails } from "@/lib/marquee"

export interface MarqueeFilm {
  readonly title: string
  readonly director: string
  readonly year: number
}

/** Letters are hung by hand: each one is a hair off, always the same way. */
function hang(letter: string, i: number): CSSProperties {
  const h = (letter.charCodeAt(0) * 31 + i * 17) % 11
  return { "--i": i, "--dy": `${(h % 3) - 1}px`, "--tilt": `${(h - 5) * 0.09}deg` } as CSSProperties
}

function Rail({ text, start, size }: { readonly text: string; readonly start: number; readonly size: string }) {
  return (
    <div className="marquee-rail poster-type" style={{ fontSize: size }}>
      {[...text].map((letter, i) =>
        letter === " " ? (
          <span key={i} className="marquee-gap" />
        ) : (
          <span key={i} className="marquee-tile" style={hang(letter, start + i)}>
            {letter}
          </span>
        )
      )}
    </div>
  )
}

/** Width of a condensed capital with its tile, in em: decides how large the letters can be. */
const LETTER_EM = 0.445

/**
 * The lit board over the entrance. It carries the film of the evening and nothing else.
 * "clearing" lets the letters fall; without a film the rails stay empty and lit.
 */
export function Marquee({ film, state }: { readonly film: MarqueeFilm | null; readonly state: "set" | "clearing" }) {
  const title = film ? marqueeRails(film.title) : [""]
  const credits = film ? `${film.director}  ${film.year}`.toLocaleUpperCase("fr") : ""
  const longest = Math.max(1, ...title.map((l) => l.length))
  const fit = (letters: number) => `94cqw / ${(Math.max(letters, 1) * LETTER_EM).toFixed(2)}`
  const titleSize = `min(var(--h) * 0.4, var(--h) * ${(0.7 / title.length).toFixed(3)}, ${fit(longest)})`
  const creditSize = `min(var(--h) * 0.14, ${fit(credits.length)})`
  const starts = title.map((_, i) => title.slice(0, i).join("").length)

  return (
    <div className="marquee" data-state={state} aria-hidden="true">
      <div className="marquee-face">
        {film ? (
          <>
            {title.map((line, i) => (
              <Rail key={`${film.title}-${i}`} text={line} start={starts[i]} size={titleSize} />
            ))}
            <Rail key={`${film.title}-credits`} text={credits} start={title.join("").length} size={creditSize} />
          </>
        ) : (
          [0, 1].map((i) => (
            <div key={i} className="marquee-rail" style={{ height: "calc(var(--h) * 0.32)" }} />
          ))
        )}
      </div>
    </div>
  )
}
