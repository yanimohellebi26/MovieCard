import Link from "next/link"
import { notFound } from "next/navigation"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { Part, Points, Side } from "@/components/layout/sheet"
import { FilmGrid, FilmPrint } from "@/components/movie/film-print"
import { AiNotice } from "@/components/ui/ai-notice"
import { FrenchNote } from "@/components/ui/french-note"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { joinLabels, nationalityLabel } from "@/lib/labels"
import { movementLabel } from "@/lib/movements"
import { getDirectorBySlug } from "@/lib/supabase/queries/directors"
import { createClient } from "@/lib/supabase/server"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const [{ lang, t }, { slug }] = await Promise.all([getLanguage(), params])
  const director = await getDirectorBySlug(await createClient(), slug).catch(() => null)
  if (!director) return { title: t("Cinéaste introuvable, MovieCard", "Director not found, MovieCard") }
  return {
    title: `${director.name}, MovieCard`,
    description:
      (lang === "fr" && director.biography?.slice(0, 160)) ||
      t(`${director.name} : style, thèmes et films`, `${director.name}: style, themes and films`),
  }
}

export default async function DirectorDetailPage({ params }: Props) {
  const [{ lang, t }, { slug }] = await Promise.all([getLanguage(), params])
  const director = await getDirectorBySlug(await createClient(), slug).catch(() => null)
  if (!director) notFound()

  const films = (await getCatalogue()).filter((f) => f.director === director.name)
  const life = director.birth_year
    ? director.death_year
      ? t(`${director.birth_year} à ${director.death_year}`, `${director.birth_year} to ${director.death_year}`)
      : t(`Naissance en ${director.birth_year}`, `Born in ${director.birth_year}`)
    : null

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={director.name}>
          <p>{[life, joinLabels(director.nationality, nationalityLabel, lang)].filter(Boolean).join(", ")}</p>
        </PageTitle>

        {films.length > 0 && (
          <section className="mb-14">
            <h2 className="poster-type mb-5 text-4xl">{t("Au catalogue", "In the catalog")}</h2>
            <FilmGrid>
              {films.map((film) => <FilmPrint key={film.id} film={film} number={film.number} />)}
            </FilmGrid>
          </section>
        )}

        <div className="sheet grid gap-x-14 gap-y-12 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="max-w-[42rem] space-y-10">
            <FrenchNote question={`Who is ${director.name}, and what makes their films recognizable?`}>
              This text is in French for now.
            </FrenchNote>
            {director.biography && (
              <Part title={t("Biographie", "Biography")}>
                <p lang="fr" className="whitespace-pre-line">{director.biography}</p>
              </Part>
            )}
            {director.visual_style && (
              <Part title="Style">
                <p lang="fr">{director.visual_style}</p>
              </Part>
            )}
            {director.signature_techniques.length > 0 && (
              <Part title="Techniques">
                <Points lang="fr" items={director.signature_techniques} />
              </Part>
            )}
            {director.recurring_themes.length > 0 && (
              <Part title={t("Thèmes", "Themes")}>
                <Points lang="fr" items={director.recurring_themes} />
              </Part>
            )}
            {director.quote && (
              <Part title={t("Citation attribuée", "Attributed quote")}>
                <blockquote lang="fr" className="border-l-2 border-rule pl-4">{director.quote}</blockquote>
              </Part>
            )}
            <AiNotice />
          </div>

          <div className="space-y-8 text-[0.9375rem]">
            {director.movement_slugs.length > 0 && (
              <Side title={t("Mouvements", "Movements")}>
                <ul className="space-y-1.5">
                  {director.movement_slugs.map((s) => (
                    <li key={s}><Link href={`/movements/${s}`} className="text-link">{movementLabel(s, lang)}</Link></li>
                  ))}
                </ul>
              </Side>
            )}
            {([
              [t("Récompenses", "Awards"), director.awards],
              ["Collaborations", director.key_collaborators],
              [t("Influences reçues", "Influenced by"), director.influences],
              [t("A influencé", "Influenced"), director.influenced],
            ] as const).map(([title, items]) =>
              items.length > 0 ? (
                <Side key={title} title={title}>
                  <ul lang="fr" className="space-y-1">{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </Side>
              ) : null
            )}
          </div>
        </div>
      </Page>
    </>
  )
}
