import { createClient } from "@/lib/supabase/server"
import { getGlossaryTerms } from "@/lib/supabase/queries/glossary"
import { GlossaryClient } from "./glossary-client"
import type { GlossaryTerm } from "@/types"

export const metadata = {
  title: "Glossaire cinematographique | MovieCard",
  description: "100+ termes de vocabulaire du cinema expliques simplement avec des exemples concrets.",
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
          Glossaire du cinema
        </h1>
        <p className="text-[var(--muted)] mt-2 max-w-2xl">
          Tous les termes essentiels du vocabulaire cinematographique,
          expliques simplement avec des exemples tires de notre catalogue.
        </p>
      </div>

      <GlossaryClient terms={terms} />
    </div>
  )
}
