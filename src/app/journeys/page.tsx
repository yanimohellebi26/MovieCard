import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getReader } from "@/lib/english"
import { getLanguage } from "@/lib/i18n/server"
import { DIFFICULTY_LABELS } from "@/lib/labels"
import { getJourneys } from "@/lib/supabase/queries/journeys"
import { createClient } from "@/lib/supabase/server"
import type { Journey, JourneyCategory } from "@/types"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Parcours, MovieCard", "Journeys, MovieCard"),
    description: t(
      "Des suites de films commentées, par mouvement, cinéaste ou thème.",
      "Films to watch in order, by movement, director or theme."
    ),
  }
}

const CATEGORIES: readonly { readonly key: JourneyCategory; readonly fr: string; readonly en: string }[] = [
  { key: "skill", fr: "Pour commencer", en: "To begin" },
  { key: "movement", fr: "Par mouvement", en: "By movement" },
  { key: "director", fr: "Par cinéaste", en: "By director" },
  { key: "theme", fr: "Par thème", en: "By theme" },
]

export default async function JourneysPage() {
  const { lang, t } = await getLanguage()
  const read = await getReader("learn", lang)
  const supabase = await createClient()
  const journeys = await getJourneys(supabase).catch(() => [] as Journey[])

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t("Parcours", "Journeys")}>
          <p>
            {t(
              "Quatre à dix films dans un ordre choisi, avec quelques lignes avant chacun pour savoir quoi regarder.",
              "Four to ten films in a chosen order, with a few lines before each one on what to look for."
            )}
          </p>
        </PageTitle>
        {journeys.length === 0 ? (
          <Notice title={t("Parcours indisponibles", "Journeys unavailable")}>
            <p>
              {t(
                "La base ne répond pas pour l'instant. Rechargez la page dans quelques minutes.",
                "The database is not responding right now. Reload the page in a few minutes."
              )}
            </p>
          </Notice>
        ) : (
          <div className="space-y-14">
            {CATEGORIES.map(({ key, fr, en }) => {
              const items = journeys.filter((j) => j.category === key)
              if (items.length === 0) return null
              return (
                <section key={key} className="grid gap-x-10 gap-y-3 md:grid-cols-[13rem_1fr]">
                  <h2 className="poster-type text-3xl text-muted">{t(fr, en)}</h2>
                  <ul>
                    {items.map((j) => (
                      <li key={j.id} className="border-t border-rule">
                        <Link href={`/journeys/${j.slug}`} className="group block py-5">
                          <span className="poster-type block text-3xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                            {t(j.title_fr, j.title)}
                          </span>
                          <span className="mt-2 block max-w-2xl leading-relaxed text-muted" {...read(j.description)} />
                          <span className="mt-2 block text-sm">
                            {t<string>(DIFFICULTY_LABELS[j.difficulty][0], DIFFICULTY_LABELS[j.difficulty][1])}
                            {j.estimated_hours ? t(`, environ ${j.estimated_hours} h de films`, `, about ${j.estimated_hours} hours of films`) : ""}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </Page>
    </>
  )
}
