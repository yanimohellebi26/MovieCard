"use client"

import Link from "next/link"
import { Notice } from "@/components/layout/page"
import { FilmPrint } from "@/components/movie/film-print"
import { buttonClass } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { CatalogueFilm } from "@/lib/catalogue"
import { LOCALES } from "@/lib/i18n"
import { useLanguage } from "@/lib/i18n/client"
import { useJournal } from "@/lib/journal/store"
import { recapOf, type YearRecap } from "@/lib/journal/summary"

/** The year of whoever uses this browser, without an account. */
export function OwnRecap({ films, year }: { readonly films: readonly CatalogueFilm[]; readonly year: number }) {
  const journal = useJournal()
  return journal ? <RecapView recap={recapOf(journal, films, year)} /> : <Skeleton className="h-80" />
}

export function RecapView({ recap }: { readonly recap: YearRecap }) {
  const { lang, t } = useLanguage()
  const { films, hours, countries, favourite, best, months } = recap

  if (films === 0) {
    return (
      <Notice title={t("Aucun film vu cette année", "No film watched this year")}>
        <p>
          {t(
            "Le premier film que vous marquerez comme vu ouvrira cette page.",
            "The first film you mark as watched will open this page."
          )}
        </p>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/" className={buttonClass("primary")}>{t("Voir le film de ce soir", "See tonight's film")}</Link>
          <Link href="/example/recap" className="text-link py-2">{t("Voir un exemple", "See an example")}</Link>
        </p>
      </Notice>
    )
  }

  const monthName = (i: number, month: "long" | "short") =>
    new Date(Date.UTC(2026, i, 15)).toLocaleDateString(LOCALES[lang], { month, timeZone: "UTC" })
  const most = Math.max(...months)

  return (
    <>
      <p className="mb-10 max-w-2xl leading-relaxed text-muted">
        {t(
          `${films} ${films > 1 ? "films" : "film"}, ${hours} heures de cinéma, ${countries} pays.`,
          `${films} ${films > 1 ? "films" : "film"}, ${hours} hours of cinema, ${countries} ${countries > 1 ? "countries" : "country"}.`
        )}
        {favourite &&
          t(
            ` Cinéaste le plus vu : ${favourite.director}, ${favourite.films} films.`,
            ` Most watched director: ${favourite.director}, ${favourite.films} films.`
          )}
      </p>
      <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[1fr_15rem]">
        <section className="sheet p-6 sm:p-10">
          <h2 className="poster-type text-3xl">{t("Films vus par mois", "Films watched each month")}</h2>
          <ol className="mt-6 flex h-64 items-end gap-1 sm:gap-3">
            {months.map((count, i) => (
              <li key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                <span className="text-sm" aria-hidden="true">{count || ""}</span>
                <span className="mt-1 block w-full bg-foreground" style={{ height: `${(count / most) * 76}%` }} />
                <span className="w-full border-t border-foreground pt-2 text-center text-sm text-muted">
                  <span className="sr-only">{monthName(i, "long")}, {count} films</span>
                  <span aria-hidden="true" className="sm:hidden">{monthName(i, "long").charAt(0).toUpperCase()}</span>
                  <span aria-hidden="true" className="hidden sm:inline">{monthName(i, "short")}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
        {best && (
          <section>
            <h2 className="poster-type mb-4 text-3xl">{t("Le mieux noté", "Best rated")}</h2>
            <div className="max-w-60">
              <FilmPrint film={best.film} note={t(`Note : ${best.rating} sur 10`, `Rating: ${best.rating} out of 10`)} />
            </div>
          </section>
        )}
      </div>
    </>
  )
}
