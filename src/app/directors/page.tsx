import { createClient } from "@/lib/supabase/server"
import { getDirectors } from "@/lib/supabase/queries/directors"
import Link from "next/link"
import { ArrowRight, MapPin, Film, Quote } from "lucide-react"
import type { Director } from "@/types"

export const metadata = {
  title: "Realisateurs | MovieCard",
  description: "Decouvrez les grands realisateurs qui ont marque l'histoire du cinema",
}

export default async function DirectorsPage() {
  const supabase = await createClient()
  let directors: Director[] = []

  try {
    directors = await getDirectors(supabase)
  } catch {
    // Table may not exist yet if migration hasn't been run
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          Realisateurs
        </h1>
        <p className="text-[var(--muted)] mt-2 max-w-2xl">
          Les cineastes qui ont defini le cinema. Explorez leur style,
          leurs themes recurrents et leur influence sur le septieme art.
        </p>
      </div>

      {directors.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {directors.map((director, i) => (
            <DirectorCard key={director.id} director={director} />
          ))}
        </div>
      )}
    </div>
  )
}

function DirectorCard({ director }: { readonly director: Director }) {
  const lifeSpan = director.birth_year
    ? `${director.birth_year}${director.death_year ? ` - ${director.death_year}` : ""}`
    : null

  return (
    <Link
      href={`/directors/${director.slug}`}
      className="group block rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 hover:border-[var(--accent)]/30 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--accent)]/5"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] font-bold text-lg">
          {director.name.split(" ").pop()?.[0] ?? "?"}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
            {director.name}
          </h2>

          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[var(--muted)]">
            {lifeSpan && <span>{lifeSpan}</span>}
            {director.nationality.length > 0 && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {director.nationality.join(", ")}
              </span>
            )}
          </div>
        </div>
      </div>

      {director.visual_style && (
        <p className="text-sm text-[var(--muted)] mt-3 line-clamp-2 leading-relaxed">
          {director.visual_style}
        </p>
      )}

      {director.quote && (
        <div className="mt-3 flex items-start gap-2">
          <Quote className="w-3 h-3 text-[var(--accent)] mt-0.5 flex-shrink-0" />
          <p className="text-xs text-[var(--muted)] italic line-clamp-2">
            {director.quote}
          </p>
        </div>
      )}

      {director.recurring_themes.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {director.recurring_themes.slice(0, 3).map((theme) => (
            <span
              key={theme}
              className="text-[10px] px-2 py-0.5 rounded-full border border-[var(--card-border)] text-[var(--muted)]"
            >
              {theme}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 mt-4 text-xs text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity">
        Decouvrir
        <ArrowRight className="w-3 h-3" />
      </div>
    </Link>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-4">
        <Film className="w-8 h-8 text-[var(--accent)]" />
      </div>
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
        Bientot disponible
      </h2>
      <p className="text-[var(--muted)] max-w-md mx-auto">
        Les profils de realisateurs sont en cours de preparation.
        Revenez bientot pour decouvrir les grands cineastes.
      </p>
    </div>
  )
}
