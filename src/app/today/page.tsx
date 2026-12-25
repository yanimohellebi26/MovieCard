import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { AiNotice } from "@/components/ui/ai-notice"
import { getCatalogue } from "@/lib/catalogue"
import { getReader } from "@/lib/english"
import { LOCALES } from "@/lib/i18n"
import { getLanguage } from "@/lib/i18n/server"
import { getTodayFact } from "@/lib/supabase/queries/daily-facts"
import { createClient } from "@/lib/supabase/server"
import { tmdbImage } from "@/lib/tmdb/image"
import type { FactType } from "@/types"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Aujourd'hui dans le cinéma, MovieCard", "Today in cinema, MovieCard"),
    description: t(
      "Un fait de l'histoire du cinéma, à la date du jour.",
      "A fact from the history of cinema, for today's date."
    ),
  }
}

const FACT_LABELS: Record<FactType, readonly [fr: string, en: string]> = {
  release: ["Sortie de film", "Film release"],
  birthday: ["Naissance", "Birth"],
  award: ["Récompense", "Award"],
  event: ["Événement", "Event"],
  death: ["Disparition", "Death"],
}

export default async function TodayPage() {
  const { lang, t } = await getLanguage()
  const read = await getReader("learn", lang)
  const fact = await getTodayFact(await createClient()).catch(() => null)
  const label = fact ? t<string>(FACT_LABELS[fact.fact_type][0], FACT_LABELS[fact.fact_type][1]) : ""
  const film = fact?.related_movie_id
    ? (await getCatalogue()).find((f) => f.id === fact.related_movie_id)
    : undefined
  const date = new Date().toLocaleDateString(LOCALES[lang], { day: "numeric", month: "long" })

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t(`Un ${date} dans le cinéma`, `${date} in cinema`)} />
        {fact ? (
          <div className="sheet grid max-w-4xl gap-8 p-6 sm:p-10 md:grid-cols-[1fr_11rem]">
            <div>
              <p className="poster-type text-6xl">{fact.year_event ?? label}</p>
              {fact.year_event && <p className="mt-1 text-sm text-muted">{label}</p>}
              <p className="mt-5 max-w-xl text-lg leading-relaxed" {...read(fact.fact_text)} />
              {(fact.related_director || fact.source) && (
                <p className="mt-4 text-sm text-muted">
                  {[fact.related_director, fact.source && t(`Source : ${fact.source}`, `Source: ${read(fact.source).children}`)].filter(Boolean).join(". ")}
                </p>
              )}
              {film && (
                <Link href={`/movie/${film.id}`} className="text-link mt-6 inline-block py-1">
                  {t(`Voir la fiche de ${film.title}`, `Open ${film.title}`)}
                </Link>
              )}
              <div className="mt-6"><AiNotice /></div>
            </div>
            {film?.poster_url && (
              <img src={tmdbImage(film.poster_url, "w342")} alt="" className="w-40 md:w-full" />
            )}
          </div>
        ) : (
          <Notice title={t("Rien de noté à cette date", "Nothing noted for this date")}>
            <p>
              {t("Le calendrier ne couvre pas encore tous les jours.", "The calendar does not cover every day yet.")}{" "}
              <Link href="/timeline" className="text-link">
                {t("Voir la frise du catalogue, année par année", "See the timeline of the catalog, year by year")}
              </Link>
            </p>
          </Notice>
        )}
      </Page>
    </>
  )
}
