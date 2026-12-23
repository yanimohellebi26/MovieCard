import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { getTodayFact } from "@/lib/supabase/queries/daily-facts"
import { createClient } from "@/lib/supabase/server"
import { tmdbImage } from "@/lib/tmdb/image"
import type { FactType } from "@/types"

export const metadata: Metadata = {
  title: "Aujourd'hui dans le cinéma, MovieCard",
  description: "Un fait de l'histoire du cinéma, à la date du jour.",
}

const FACT_LABELS: Record<FactType, string> = {
  release: "Sortie de film",
  birthday: "Naissance",
  award: "Récompense",
  event: "Événement",
  death: "Disparition",
}

export default async function TodayPage() {
  const fact = await getTodayFact(await createClient()).catch(() => null)
  const film = fact?.related_movie_id
    ? (await getCatalogue()).find((f) => f.id === fact.related_movie_id)
    : undefined
  const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" })

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={`Un ${date} dans le cinéma`} />
        {fact ? (
          <div className="sheet grid max-w-4xl gap-8 p-6 sm:p-10 md:grid-cols-[1fr_11rem]">
            <div>
              <p className="poster-type text-6xl">{fact.year_event ?? FACT_LABELS[fact.fact_type]}</p>
              {fact.year_event && <p className="mt-1 text-sm text-muted">{FACT_LABELS[fact.fact_type]}</p>}
              <p className="mt-5 max-w-xl text-lg leading-relaxed">{fact.fact_text}</p>
              {(fact.related_director || fact.source) && (
                <p className="mt-4 text-sm text-muted">
                  {[fact.related_director, fact.source && `Source : ${fact.source}`].filter(Boolean).join(". ")}
                </p>
              )}
              {film && (
                <Link href={`/movie/${film.id}`} className="text-link mt-6 inline-block py-1">
                  Voir la fiche de {film.title}
                </Link>
              )}
            </div>
            {film?.poster_url && (
              <img src={tmdbImage(film.poster_url, "w342")} alt="" className="w-40 md:w-full" />
            )}
          </div>
        ) : (
          <Notice title="Rien de noté à cette date">
            <p>
              Le calendrier ne couvre pas encore tous les jours. La{" "}
              <Link href="/timeline" className="text-link">frise</Link> montre tout le catalogue, année par année.
            </p>
          </Notice>
        )}
      </Page>
    </>
  )
}
