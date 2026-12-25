import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { FrenchNote } from "@/components/ui/french-note"
import { getLanguage } from "@/lib/i18n/server"
import { countryLabel, joinLabels, periodLabel } from "@/lib/labels"
import { withoutOpeningCheer } from "@/lib/movements"
import { getMovements } from "@/lib/supabase/queries/movements"
import { createClient } from "@/lib/supabase/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Mouvements, MovieCard", "Movements, MovieCard"),
    description: t(
      "22 mouvements du cinéma mondial, leurs films et leurs cinéastes",
      "22 movements of world cinema, their films and their directors"
    ),
  }
}

export default async function MovementsPage() {
  const { lang, t } = await getLanguage()
  const supabase = await createClient()
  const movements = await getMovements(supabase).catch(() => [])

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t("Mouvements", "Movements")}>
          <p>
            {t(
              "Du cinéma muet à la nouvelle vague roumaine, avec les films du catalogue qui s'y rattachent.",
              "From silent films to the Romanian New Wave, with the films of the catalog that belong to them."
            )}
          </p>
          <div className="mt-4">
            <FrenchNote question="Which film movements should I start with, and why?">The texts are in French for now.</FrenchNote>
          </div>
        </PageTitle>
        {movements.length === 0 ? (
          <Notice title={t("Mouvements indisponibles", "Movements unavailable")}>
            <p>
              {t(
                "La base ne répond pas pour l'instant. Rechargez la page dans quelques minutes.",
                "The database is not responding right now. Reload the page in a few minutes."
              )}
            </p>
          </Notice>
        ) : (
          <ul>
            {movements.map((m) => (
              <li key={m.id} className="border-t border-rule last:border-b">
                <Link href={`/movements/${m.slug}`} className="group grid gap-x-10 gap-y-2 py-6 md:grid-cols-[20rem_1fr]">
                  <span>
                    <span className="poster-type block text-3xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                      {t(m.name_fr, m.name)}
                    </span>
                    <span className="mt-1.5 block text-sm text-muted">
                      {periodLabel(m.period, lang)}, {joinLabels(m.country, countryLabel, lang)}
                    </span>
                  </span>
                  <span lang="fr" className="line-clamp-3 max-w-2xl leading-relaxed text-muted">
                    {withoutOpeningCheer(m.description)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  )
}
