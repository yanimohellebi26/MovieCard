"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { LobbyCard } from "@/components/cards/lobby-card"
import { Marquee } from "@/components/marquee"
import { MovieFilters } from "@/components/movie/movie-filters"
import { Button, buttonClass } from "@/components/ui/button"
import { hashString } from "@/lib/card-engine/prng"
import type { CatalogueFilm } from "@/lib/catalogue"
import { useSuggestion } from "@/lib/hooks/use-suggestion"
import { useLanguage } from "@/lib/i18n/client"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"
import type { DrawFilters } from "@/lib/tonight"
import { formatRuntime } from "@/lib/utils/format"

interface TonightProps {
  readonly first: CatalogueFilm | null
  readonly total: number
  readonly genres: readonly string[]
  readonly countries: readonly string[]
}

export function Tonight({ first, total, genres, countries }: TonightProps) {
  const { lang, t } = useLanguage()
  const [filters, setFilters] = useState<DrawFilters>({})
  const { film, drawn, isDrawing, isClearing, error, draw } = useSuggestion(first, filters)
  const active = Object.values(filters).filter(Boolean).length

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <Marquee film={film} state={isClearing ? "clearing" : "set"} />
      </div>

      <div className="mx-auto grid max-w-6xl gap-x-14 gap-y-12 px-4 pb-20 pt-9 sm:px-6 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h1 className="poster-type text-balance text-5xl sm:text-6xl">{t("On regarde quoi ce soir ?", "What are we watching tonight?")}</h1>
          <p className="mt-4 max-w-md leading-relaxed text-muted" aria-live="polite">
            {!film
              ? t(
                  "Le catalogue ne répond pas pour l'instant. Rechargez la page dans quelques minutes.",
                  "The catalog is not responding right now. Reload the page in a few minutes."
                )
              : drawn
                ? t(
                    `Le tirage a donné ${film.title}, de ${film.director}, ${film.year}.`,
                    `The draw gave ${film.title}, by ${film.director}, ${film.year}.`
                  )
                : t(
                    `Au fronton : ${film.title}, de ${film.director}, le même film pour tout le monde jusqu'à minuit. S'il ne vous dit rien, tirez-en un autre parmi les ${total} du catalogue.`,
                    `On the marquee: ${film.title}, by ${film.director}, the same film for everyone until midnight in Paris. Not in the mood? Draw another from the ${total} in the catalog.`
                  )}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button onClick={draw} loading={isDrawing} disabled={total === 0} className="min-w-48">
              {isDrawing ? t("Tirage…", "Drawing…") : t("Tirer un autre film", "Draw another film")}
            </Button>
            {film && (
              <Link href={`/movie/${film.id}`} className={buttonClass("secondary")}>
                {t("Voir la fiche", "Open this film")}
              </Link>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-error">
              {error}
            </p>
          )}

          <details className="group mt-7 max-w-md border-t border-rule pt-1">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[0.9375rem] text-muted hover:text-foreground">
              {t("Choisir un genre, un pays, une durée", "Choose a genre, a country, a length")}
              {active > 0 && ` (${active})`}
              <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="pb-2 pt-2">
              <MovieFilters genres={genres} countries={countries} value={filters} onChange={setFilters} />
              {active > 0 && (
                <Button variant="ghost" className="mt-2 px-0" onClick={() => setFilters({})}>
                  {t("Effacer les choix", "Clear choices")}
                </Button>
              )}
            </div>
          </details>
        </div>

        {film && (
          <div className={isClearing ? "opacity-40 transition-opacity duration-300" : "transition-opacity duration-300"}>
            <LobbyCard
              key={film.id}
              film={film}
              seed={hashString(film.title)}
              rarity="rare"
              number={film.number}
              total={total}
              large
            />
            <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
              <Fact label="Genre" value={joinLabels(film.genre, genreLabel, lang)} />
              <Fact label={t("Pays", "Country")} value={joinLabels(film.country, countryLabel, lang)} />
              {film.runtime !== null && <Fact label={t("Durée", "Length")} value={formatRuntime(film.runtime, lang)} />}
            </dl>
          </div>
        )}
      </div>
    </>
  )
}

function Fact({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="flex gap-3 sm:block">
      <dt className="w-16 shrink-0 text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
