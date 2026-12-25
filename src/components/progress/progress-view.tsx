"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { Notice } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { CatalogueFilm, FilmSets } from "@/lib/catalogue"
import { LOCALES } from "@/lib/i18n"
import { useLanguage } from "@/lib/i18n/client"
import { useJournal } from "@/lib/journal/store"
import { progressOf, type Progress } from "@/lib/journal/summary"
import { countryLabel, genreLabel } from "@/lib/labels"
import { LEVELS, LEVEL_NAMES } from "@/lib/score/calculator"
import { collectionPercent } from "@/lib/score/collection"
import { formatMark } from "@/lib/utils/format"
import { BadgeGallery } from "./badge-gallery"
import { Bars, type BarRow } from "./bars"

/** The progress of whoever uses this browser, without an account. */
export function OwnProgress({ films, sets }: { readonly films: readonly CatalogueFilm[]; readonly sets: FilmSets }) {
  const journal = useJournal()
  return journal ? <ProgressView progress={progressOf(journal, films, sets)} /> : <Skeleton className="h-[34rem]" />
}

function Section({ title, children }: { readonly title: ReactNode; readonly children: ReactNode }) {
  return (
    <section>
      <h2 className="poster-type mb-4 text-3xl">{title}</h2>
      {children}
    </section>
  )
}

export function ProgressView({ progress }: { readonly progress: Progress }) {
  const { lang, t } = useLanguage()
  const { score, averageRating, cards, catalogueSize, currentWeeks, bestWeeks } = progress

  if (progress.watched === 0) {
    return (
      <Notice title={t("Aucun film vu pour l'instant", "No film watched yet")}>
        <p>
          {t(
            "Le score, les genres et les pays se remplissent à partir du premier film.",
            "The score, the genres and the countries fill up from the first film."
          )}
        </p>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/" className={buttonClass("primary")}>{t("Voir le film de ce soir", "See tonight's film")}</Link>
          <Link href="/example/progress" className="text-link py-2">{t("Voir un exemple", "See an example")}</Link>
        </p>
      </Notice>
    )
  }

  const topRows = (counts: Readonly<Record<string, number>>, label: typeof genreLabel): BarRow[] =>
    Object.entries(counts)
      .map(([key, value]) => ({ label: label(key, lang), value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, LOCALES[lang]))
      .slice(0, 8)

  const percent = collectionPercent(cards, catalogueSize)
  const facts: readonly (readonly [string, string])[] = [
    [t("Films vus", "Films watched"), String(progress.watched)],
    [t("Heures de cinéma", "Hours of cinema"), String(Math.round(progress.minutes / 60))],
    [
      t("Note moyenne", "Average rating"),
      averageRating === null
        ? t("aucune", "none")
        : t(`${formatMark(averageRating, lang)} sur 10`, `${formatMark(averageRating, lang)} out of 10`),
    ],
    [t("Cartes", "Cards"), t(`${cards} sur ${catalogueSize} (${percent} %)`, `${cards} of ${catalogueSize} (${percent}%)`)],
    [
      t("Semaines de suite", "Weeks in a row"),
      bestWeeks > 0 ? t(`${currentWeeks}, record ${bestWeeks}`, `${currentWeeks}, best ${bestWeeks}`) : "0",
    ],
  ]

  const points: readonly BarRow[] = (
    [
      [t("Films vus", "Films watched"), score.filmsWatchedScore, 30],
      [t("Mouvements", "Movements"), score.movementCoverage, 20],
      [t("Pays", "Countries"), score.countryDiversity, 15],
      [t("Époques", "Decades"), score.eraCoverage, 15],
      [t("Réalisateurs", "Directors"), score.directorDepth, 10],
      [t("Parcours", "Journeys"), score.journeyCompletion, 10],
    ] as const
  ).map(([label, value, max]) => ({ label, value, max, text: `${value} / ${max}` }))

  const [levelFr, levelEn] = LEVEL_NAMES[score.level - 1]
  const next = LEVELS[score.level]

  return (
    <div className="sheet space-y-12 p-6 sm:p-10">
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
        <section>
          <h2 className="poster-type text-3xl">{t(levelFr, levelEn)}</h2>
          <p className="poster-type mt-2 text-[6.5rem] leading-[0.85]">
            {score.total}
            <span className="text-4xl text-muted"> / 100</span>
          </p>
          <p className="mb-6 mt-4 text-[0.9375rem] text-muted">
            {t(`Niveau ${score.level} sur 8`, `Level ${score.level} of 8`)}
            {next !== undefined && t(`, le suivant à ${next} points`, `, the next one at ${next} points`)}
          </p>
          <Bars rows={points} />
        </section>
        <dl className="self-end">
          {facts.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-t border-rule py-3 last:border-b">
              <dt className="text-muted">{label}</dt>
              <dd className="poster-type text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
        <Section title={t("Genres les plus vus", "Most watched genres")}>
          <Bars rows={topRows(progress.genres, genreLabel)} />
        </Section>
        <Section title={t("Pays les plus vus", "Most watched countries")}>
          <Bars rows={topRows(progress.countries, countryLabel)} />
        </Section>
      </div>

      <BadgeGallery won={progress.badges} />
    </div>
  )
}
