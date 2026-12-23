import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { DIFFICULTY_LABELS } from "@/lib/labels"
import { getJourneys } from "@/lib/supabase/queries/journeys"
import { createClient } from "@/lib/supabase/server"
import type { Journey, JourneyCategory } from "@/types"

export const metadata: Metadata = {
  title: "Parcours, MovieCard",
  description: "Des suites de films commentées, par mouvement, cinéaste ou thème.",
}

const CATEGORIES: readonly { readonly key: JourneyCategory; readonly title: string }[] = [
  { key: "skill", title: "Pour commencer" },
  { key: "movement", title: "Par mouvement" },
  { key: "director", title: "Par cinéaste" },
  { key: "theme", title: "Par thème" },
]

export default async function JourneysPage() {
  const supabase = await createClient()
  const journeys = await getJourneys(supabase).catch(() => [] as Journey[])

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title="Parcours">
          <p>
            Quatre à dix films dans un ordre choisi, avec quelques lignes avant chacun pour savoir quoi regarder.
          </p>
        </PageTitle>
        {journeys.length === 0 ? (
          <Notice title="Parcours indisponibles">
            <p>La base ne répond pas pour l&apos;instant. Rechargez la page dans quelques minutes.</p>
          </Notice>
        ) : (
          <div className="space-y-14">
            {CATEGORIES.map(({ key, title }) => {
              const items = journeys.filter((j) => j.category === key)
              if (items.length === 0) return null
              return (
                <section key={key} className="grid gap-x-10 gap-y-3 md:grid-cols-[13rem_1fr]">
                  <h2 className="poster-type text-3xl text-muted">{title}</h2>
                  <ul>
                    {items.map((j) => (
                      <li key={j.id} className="border-t border-rule">
                        <Link href={`/journeys/${j.slug}`} className="group block py-5">
                          <span className="poster-type block text-3xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                            {j.title_fr}
                          </span>
                          <span className="mt-2 block max-w-2xl leading-relaxed text-muted">{j.description}</span>
                          <span className="mt-2 block text-sm">
                            {DIFFICULTY_LABELS[j.difficulty]}
                            {j.estimated_hours ? `, environ ${j.estimated_hours} h de films` : ""}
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
