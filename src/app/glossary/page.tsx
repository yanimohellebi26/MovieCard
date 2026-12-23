import type { Metadata } from "next"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getGlossaryTerms } from "@/lib/supabase/queries/glossary"
import { createClient } from "@/lib/supabase/server"
import { GlossaryClient } from "./glossary-client"

export const metadata: Metadata = {
  title: "Glossaire du cinéma, MovieCard",
  description: "Le vocabulaire du cinéma expliqué avec des exemples.",
}

interface GlossaryPageProps {
  readonly searchParams: Promise<{ search?: string | string[] }>
}

export default async function GlossaryPage({ searchParams }: GlossaryPageProps) {
  const { search } = await searchParams
  const terms = await getGlossaryTerms(await createClient()).catch(() => [])

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title="Glossaire">
          {terms.length > 0 && (
            <p>{terms.length} termes de cadrage, de montage, de son et de récit, chacun avec un exemple.</p>
          )}
        </PageTitle>
        {terms.length === 0 ? (
          <Notice title="Glossaire indisponible">
            <p>La base ne répond pas pour l&apos;instant. Rechargez la page dans quelques minutes.</p>
          </Notice>
        ) : (
          <GlossaryClient terms={terms} initialSearch={typeof search === "string" ? search : ""} />
        )}
      </Page>
    </>
  )
}
