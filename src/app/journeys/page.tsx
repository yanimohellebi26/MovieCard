import { createClient } from "@/lib/supabase/server"
import { getJourneys } from "@/lib/supabase/queries/journeys"
import Link from "next/link"
import { ArrowRight, BookOpen, Clock, Film, User, Palette, GraduationCap } from "lucide-react"
import { cn } from "@/lib/utils/cn"
import type { Journey, JourneyCategory, Difficulty } from "@/types"

export const metadata = {
  title: "Parcours cinematographiques | MovieCard",
  description: "Des parcours guides pour devenir cinephile. Explorez le cinema par mouvement, realisateur ou theme.",
}

const CATEGORY_CONFIG: Record<JourneyCategory, { label: string; icon: typeof BookOpen; color: string }> = {
  movement: { label: "Mouvement", icon: BookOpen, color: "#3b82f6" },
  director: { label: "Realisateur", icon: User, color: "#a855f7" },
  theme: { label: "Theme", icon: Palette, color: "#f59e0b" },
  skill: { label: "Niveau", icon: GraduationCap, color: "#22c55e" },
}

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string }> = {
  beginner: { label: "Debutant", color: "#22c55e" },
  intermediate: { label: "Intermediaire", color: "#f59e0b" },
  advanced: { label: "Avance", color: "#ef4444" },
}

export default async function JourneysPage() {
  const supabase = await createClient()
  let journeys: Journey[] = []

  try {
    journeys = await getJourneys(supabase)
  } catch {
    // Table may not exist yet
  }

  // Group by category
  const grouped = new Map<JourneyCategory, Journey[]>()
  for (const j of journeys) {
    const cat = j.category as JourneyCategory
    if (!grouped.has(cat)) grouped.set(cat, [])
    grouped.get(cat)!.push(j)
  }

  const categoryOrder: JourneyCategory[] = ["skill", "movement", "director", "theme"]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          Parcours cinematographiques
        </h1>
        <p className="text-[var(--muted)] mt-2 max-w-2xl">
          Des sequences de films guides pour apprendre le cinema pas a pas.
          Chaque parcours vous emmene a travers 4 a 10 films avec du contexte
          avant et apres chaque visionnage.
        </p>
      </div>

      {journeys.length === 0 ? (
        <div className="text-center py-20">
          <Film className="w-12 h-12 text-[var(--accent)] mx-auto mb-3" />
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">Bientot disponible</h2>
          <p className="text-[var(--muted)]">Les parcours sont en cours de preparation.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {categoryOrder.map((cat) => {
            const items = grouped.get(cat)
            if (!items?.length) return null
            const config = CATEGORY_CONFIG[cat]

            return (
              <section key={cat}>
                <div className="flex items-center gap-2 mb-5">
                  <config.icon className="w-5 h-5" style={{ color: config.color }} />
                  <h2 className="text-xl font-bold text-[var(--foreground)]">{config.label}s</h2>
                  <span className="text-xs text-[var(--muted)]">({items.length})</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((journey) => (
                    <JourneyCard key={journey.id} journey={journey} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

function JourneyCard({ journey }: { readonly journey: Journey }) {
  const catConfig = CATEGORY_CONFIG[journey.category as JourneyCategory]
  const diffConfig = DIFFICULTY_CONFIG[journey.difficulty as Difficulty]

  return (
    <Link
      href={`/journeys/${journey.slug}`}
      className="group block rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 hover:border-[var(--accent)]/30 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--accent)]/5"
    >
      <div className="flex items-start justify-between mb-3">
        <span
          className="text-[10px] font-medium px-2 py-0.5 rounded-full"
          style={{ color: catConfig.color, backgroundColor: `${catConfig.color}15` }}
        >
          {catConfig.label}
        </span>
        <span
          className="text-[10px] font-medium px-2 py-0.5 rounded-full"
          style={{ color: diffConfig.color, backgroundColor: `${diffConfig.color}15` }}
        >
          {diffConfig.label}
        </span>
      </div>

      <h3 className="text-lg font-bold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
        {journey.title_fr}
      </h3>

      <p className="text-sm text-[var(--muted)] mt-2 line-clamp-2 leading-relaxed">
        {journey.description}
      </p>

      <div className="flex items-center gap-3 mt-4 text-xs text-[var(--muted)]">
        {journey.estimated_hours && (
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            ~{journey.estimated_hours}h
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 mt-3 text-xs text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity">
        Commencer
        <ArrowRight className="w-3 h-3" />
      </div>
    </Link>
  )
}
