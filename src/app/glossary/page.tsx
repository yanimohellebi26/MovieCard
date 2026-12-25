import type { Metadata } from "next"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getReader } from "@/lib/english"
import { getLanguage } from "@/lib/i18n/server"
import { getGlossaryTerms } from "@/lib/supabase/queries/glossary"
import { createClient } from "@/lib/supabase/server"
import { GlossaryClient, type GlossaryEntry } from "./glossary-client"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Glossaire du cinéma, MovieCard", "Film glossary, MovieCard"),
    description: t(
      "Le vocabulaire du cinéma expliqué avec des exemples.",
      "The vocabulary of cinema, explained with examples."
    ),
  }
}

interface GlossaryPageProps {
  readonly searchParams: Promise<{ search?: string | string[] }>
}

export default async function GlossaryPage({ searchParams }: GlossaryPageProps) {
  const [{ lang, t }, { search }] = await Promise.all([getLanguage(), searchParams])
  const read = await getReader("learn", lang)
  const terms = (await getGlossaryTerms(await createClient()).catch(() => [])).map((term): GlossaryEntry => ({
    id: term.id,
    term: term.term,
    term_fr: term.term_fr,
    category: term.category,
    difficulty: term.difficulty,
    definition: read(term.definition),
    example: term.example_description ? read(term.example_description) : null,
  }))

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t("Glossaire", "Glossary")}>
          {terms.length > 0 && (
            <p>
              {t(
                `${terms.length} termes de cadrage, de montage, de son et de récit, chacun avec un exemple.`,
                `${terms.length} terms about framing, editing, sound and storytelling, each with an example.`
              )}
            </p>
          )}
        </PageTitle>
        {terms.length === 0 ? (
          <Notice title={t("Glossaire indisponible", "Glossary unavailable")}>
            <p>
              {t(
                "La base ne répond pas pour l'instant. Rechargez la page dans quelques minutes.",
                "The database is not responding right now. Reload the page in a few minutes."
              )}
            </p>
          </Notice>
        ) : (
          <GlossaryClient terms={terms} initialSearch={typeof search === "string" ? search : ""} />
        )}
      </Page>
    </>
  )
}
