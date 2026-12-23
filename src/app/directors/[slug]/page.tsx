import Link from "next/link"
import { notFound } from "next/navigation"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { Part, Points, Side } from "@/components/layout/sheet"
import { FilmGrid, FilmPrint } from "@/components/movie/film-print"
import { AiNotice } from "@/components/ui/ai-notice"
import { getCatalogue } from "@/lib/catalogue"
import { countryLabel, joinLabels } from "@/lib/labels"
import { movementLabel } from "@/lib/movements"
import { getDirectorBySlug } from "@/lib/supabase/queries/directors"
import { createClient } from "@/lib/supabase/server"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const director = await getDirectorBySlug(await createClient(), slug).catch(() => null)
  if (!director) return { title: "Cinéaste introuvable, MovieCard" }
  return {
    title: `${director.name}, MovieCard`,
    description: director.biography?.slice(0, 160) ?? `${director.name} : style, thèmes et films`,
  }
}

export default async function DirectorDetailPage({ params }: Props) {
  const { slug } = await params
  const director = await getDirectorBySlug(await createClient(), slug).catch(() => null)
  if (!director) notFound()

  const films = (await getCatalogue()).filter((f) => f.director === director.name)
  const life = director.birth_year
    ? director.death_year
      ? `${director.birth_year} à ${director.death_year}`
      : `Naissance en ${director.birth_year}`
    : null

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={director.name}>
          <p>{[life, joinLabels(director.nationality, countryLabel)].filter(Boolean).join(", ")}</p>
        </PageTitle>

        {films.length > 0 && (
          <section className="mb-14">
            <h2 className="poster-type mb-5 text-4xl">Au catalogue</h2>
            <FilmGrid>
              {films.map((film) => <FilmPrint key={film.id} film={film} number={film.number} />)}
            </FilmGrid>
          </section>
        )}

        <div className="sheet grid gap-x-14 gap-y-12 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="max-w-[42rem] space-y-10">
            {director.biography && (
              <Part title="Biographie">
                <p className="whitespace-pre-line">{director.biography}</p>
              </Part>
            )}
            {director.visual_style && (
              <Part title="Style">
                <p>{director.visual_style}</p>
              </Part>
            )}
            {director.signature_techniques.length > 0 && (
              <Part title="Techniques">
                <Points items={director.signature_techniques} />
              </Part>
            )}
            {director.recurring_themes.length > 0 && (
              <Part title="Thèmes">
                <Points items={director.recurring_themes} />
              </Part>
            )}
            {director.quote && (
              <Part title="Citation attribuée">
                <blockquote className="border-l-2 border-rule pl-4">{director.quote}</blockquote>
              </Part>
            )}
            <AiNotice />
          </div>

          <div className="space-y-8 text-[0.9375rem]">
            {director.movement_slugs.length > 0 && (
              <Side title="Mouvements">
                <ul className="space-y-1.5">
                  {director.movement_slugs.map((s) => (
                    <li key={s}><Link href={`/movements/${s}`} className="text-link">{movementLabel(s)}</Link></li>
                  ))}
                </ul>
              </Side>
            )}
            {([
              ["Récompenses", director.awards],
              ["Collaborations", director.key_collaborators],
              ["Influences reçues", director.influences],
              ["A influencé", director.influenced],
            ] as const).map(([title, items]) =>
              items.length > 0 ? (
                <Side key={title} title={title}>
                  <ul className="space-y-1">{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </Side>
              ) : null
            )}
          </div>
        </div>
      </Page>
    </>
  )
}
