import { createClient } from "@/lib/supabase/server"
import { getGlossaryTerms } from "@/lib/supabase/queries/glossary"
import { GlossaryClient } from "./glossary-client"
import type { GlossaryTerm } from "@/types"

export const metadata = {
  title: "Glossaire du cinéma | MovieCard",
  description: "Le vocabulaire du cinéma expliqué avec des exemples.",
}

export default async function GlossaryPage() {
  const supabase = await createClient()
  let terms: GlossaryTerm[] = []

  try {
    terms = await getGlossaryTerms(supabase)
  } catch {
    // Table may not exist yet
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          Glossaire du cinéma
        </h1>
        <p className="text-[var(--muted)] mt-2 max-w-2xl">
          {terms.length} termes de cadrage, de montage, de son et de récit, chacun avec un exemple.
        </p>
      </div>

      <GlossaryClient terms={terms} />
    </div>
  )
}
