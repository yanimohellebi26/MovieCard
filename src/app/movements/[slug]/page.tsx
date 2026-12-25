import Link from "next/link"
import { notFound } from "next/navigation"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { Entries, Part, Points, Side } from "@/components/layout/sheet"
import { FilmGrid, FilmPrint } from "@/components/movie/film-print"
import { AiNotice } from "@/components/ui/ai-notice"
import { FrenchNote } from "@/components/ui/french-note"
import { getCatalogue } from "@/lib/catalogue"
import { getReader, type ReadFrench } from "@/lib/english"
import { getLanguage } from "@/lib/i18n/server"
import { countryLabel, joinLabels, periodLabel } from "@/lib/labels"
import { movementLabel, movementSlug, withoutOpeningCheer } from "@/lib/movements"
import { getMovementBySlug, getMovements } from "@/lib/supabase/queries/movements"
import { createClient } from "@/lib/supabase/server"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const [{ lang, t }, { slug }] = await Promise.all([getLanguage(), params])
  const movement = await getMovementBySlug(await createClient(), slug).catch(() => null)
  if (!movement) return { title: t("Mouvement introuvable, MovieCard", "Movement not found, MovieCard") }
  return {
    title: `${t(movement.name_fr, movement.name)}, MovieCard`,
    description: (await getReader("learn", lang))(withoutOpeningCheer(movement.description)).children.slice(0, 160),
  }
}

export default async function MovementDetailPage({ params }: Props) {
  const [{ lang, t }, { slug }] = await Promise.all([getLanguage(), params])
  const supabase = await createClient()
  const movement = await getMovementBySlug(supabase, slug).catch(() => null)
  if (!movement) notFound()
  const read = await getReader("learn", lang)
  const description = withoutOpeningCheer(movement.description)
  // An influence is the slug of a movement, or a few words of French.
  const readMovement: ReadFrench = (value) =>
    movementSlug(value) ? { lang, children: movementLabel(value, lang) } : read(value)

  const [films, allMovements] = await Promise.all([getCatalogue(), getMovements(supabase).catch(() => [])])
  const ownFilms = films.filter((f) => movementSlug(f.movement) === movement.slug)

  // No film of the catalogue carries this movement: show the films of its directors instead,
  // and say so. "Ousmane Sembène (Sénégal)" is the same person as "Ousmane Sembène".
  const keyDirectors = new Set(movement.key_directors.map((d) => d.replace(/\s*\(.*\)$/, "")))
  const directorFilms = ownFilms.length === 0 ? films.filter((f) => keyDirectors.has(f.director)) : []
  const listed = ownFilms.length > 0 ? ownFilms : directorFilms

  const related = allMovements
    .filter(
      (m) =>
        m.slug !== movement.slug &&
        (movement.influenced_by.includes(m.slug) ||
          movement.influenced.includes(m.slug) ||
          m.country.some((c) => movement.country.includes(c)))
    )
    .slice(0, 4)

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t(movement.name_fr, movement.name)}>
          <p>
            {periodLabel(movement.period, lang)}, {joinLabels(movement.country, countryLabel, lang)}
          </p>
        </PageTitle>

        <div className="sheet grid gap-x-14 gap-y-12 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="max-w-[42rem] space-y-10">
            <FrenchNote
              read={read}
              texts={[description, ...movement.key_characteristics]}
              question={`What is ${movement.name}, and which films should I start with?`}
            >
              This text is in French for now.
            </FrenchNote>
            <p className="whitespace-pre-line text-lg leading-relaxed" {...read(description)} />
            {movement.key_characteristics.length > 0 && (
              <Part title={t("À quoi on le reconnaît", "How to recognize it")}>
                <Points read={read} items={movement.key_characteristics} />
              </Part>
            )}
            {movement.historical_context && (
              <Part title={t("Contexte historique", "Historical context")}>
                <p className="whitespace-pre-line" {...read(movement.historical_context)} />
              </Part>
            )}
            {movement.cultural_impact && (
              <Part title={t("Ce qu'il a laissé", "What it left behind")}>
                <p className="whitespace-pre-line" {...read(movement.cultural_impact)} />
              </Part>
            )}
            <AiNotice />
          </div>

          <div className="space-y-8 text-[0.9375rem]">
            {movement.key_directors.length > 0 && (
              <Side title={t("Principaux cinéastes", "Main directors")}>
                <Entries read={read} items={movement.key_directors} />
              </Side>
            )}
            {movement.influenced_by.length > 0 && (
              <Side title={t("Influencé par", "Influenced by")}>
                <Entries read={readMovement} items={movement.influenced_by} />
              </Side>
            )}
            {movement.influenced.length > 0 && (
              <Side title={t("A influencé", "Influenced")}>
                <Entries read={readMovement} items={movement.influenced} />
              </Side>
            )}
            {related.length > 0 && (
              <Side title={t("Mouvements voisins", "Related movements")}>
                <ul className="space-y-1.5">
                  {related.map((m) => (
                    <li key={m.id}>
                      <Link href={`/movements/${m.slug}`} className="text-link">{t(m.name_fr, m.name)}</Link>
                    </li>
                  ))}
                </ul>
              </Side>
            )}
          </div>
        </div>

        <section className="mt-16">
          <h2 className="poster-type text-balance text-4xl">
            {ownFilms.length > 0
              ? t("Films du mouvement au catalogue", "Films of this movement in the catalog")
              : t("Aucun film du catalogue n'est rattaché à ce mouvement", "No film in the catalog belongs to this movement")}
          </h2>
          {ownFilms.length === 0 && (
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">
              {directorFilms.length > 0
                ? t(
                    "Voici les films de ses principaux cinéastes que contient le catalogue. Ils n'appartiennent pas forcément au mouvement.",
                    "Here are the catalog's films by its main directors. They do not all belong to the movement."
                  )
                : t("Ses principaux cinéastes n'y sont pas non plus.", "Its main directors are not there either.")}
            </p>
          )}
          {listed.length > 0 && (
            <div className="mt-7">
              <FilmGrid>
                {listed.map((film) => <FilmPrint key={film.id} film={film} number={film.number} />)}
              </FilmGrid>
            </div>
          )}
        </section>
      </Page>
    </>
  )
}
