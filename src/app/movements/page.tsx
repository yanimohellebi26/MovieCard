import type { Metadata } from "next"
import Link from "next/link"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { countryLabel, joinLabels, periodLabel } from "@/lib/labels"
import { withoutOpeningCheer } from "@/lib/movements"
import { getMovements } from "@/lib/supabase/queries/movements"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Mouvements, MovieCard",
  description: "22 mouvements du cinéma mondial, leurs films et leurs cinéastes",
}

export default async function MovementsPage() {
  const supabase = await createClient()
  const movements = await getMovements(supabase).catch(() => [])

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title="Mouvements">
          <p>Du cinéma muet à la nouvelle vague roumaine, avec les films du catalogue qui s&apos;y rattachent.</p>
        </PageTitle>
        {movements.length === 0 ? (
          <Notice title="Mouvements indisponibles">
            <p>La base ne répond pas pour l&apos;instant. Rechargez la page dans quelques minutes.</p>
          </Notice>
        ) : (
          <ul>
            {movements.map((m) => (
              <li key={m.id} className="border-t border-rule last:border-b">
                <Link href={`/movements/${m.slug}`} className="group grid gap-x-10 gap-y-2 py-6 md:grid-cols-[20rem_1fr]">
                  <span>
                    <span className="poster-type block text-3xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                      {m.name_fr}
                    </span>
                    <span className="mt-1.5 block text-sm text-muted">
                      {periodLabel(m.period)}, {joinLabels(m.country, countryLabel)}
                    </span>
                  </span>
                  <span className="line-clamp-3 max-w-2xl leading-relaxed text-muted">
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
