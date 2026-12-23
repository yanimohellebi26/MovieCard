import { createClient } from "@/lib/supabase/server"
import { getTodayFact } from "@/lib/supabase/queries/daily-facts"
import Link from "next/link"
import { Calendar, Film, Star, User, Award, Skull } from "lucide-react"
import type { FactType } from "@/types"

export const metadata = {
  title: "Aujourd'hui dans le cinéma | MovieCard",
  description: "Chaque jour, un fait marquant de l'histoire du cinéma.",
}

const FACT_TYPE_CONFIG: Record<FactType, { label: string; icon: typeof Film; color: string }> = {
  release: { label: "Sortie de film", icon: Film, color: "#3b82f6" },
  birthday: { label: "Naissance", icon: Star, color: "#f59e0b" },
  award: { label: "Récompense", icon: Award, color: "#a855f7" },
  event: { label: "Événement", icon: Calendar, color: "#22c55e" },
  death: { label: "Disparition", icon: Skull, color: "#64748b" },
}

export default async function TodayPage() {
  const supabase = await createClient()
  let fact = null

  try {
    fact = await getTodayFact(supabase)
  } catch {
    // Table may not exist
  }

  const now = new Date()
  const dateStr = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-widest text-[var(--muted)] mb-2">
          Aujourd&apos;hui dans le cinéma
        </p>
        <h1 className="text-4xl font-bold text-[var(--foreground)] font-display capitalize">
          {dateStr}
        </h1>
      </div>

      {fact ? (
        <DailyFactCard fact={fact} />
      ) : (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-[var(--accent)] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
            Pas de fait pour aujourd&apos;hui
          </h2>
          <p className="text-[var(--muted)]">
            Les faits quotidiens sont en cours de préparation.
          </p>
        </div>
      )}
    </div>
  )
}

function DailyFactCard({ fact }: { readonly fact: NonNullable<Awaited<ReturnType<typeof getTodayFact>>> }) {
  const config = FACT_TYPE_CONFIG[fact.fact_type as FactType] ?? FACT_TYPE_CONFIG.event
  const Icon = config.icon

  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-8 relative overflow-hidden">
      {/* Decorative accent */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: config.color }}
      />

      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${config.color}15` }}
        >
          <Icon className="w-4 h-4" style={{ color: config.color }} />
        </div>
        <span className="text-xs font-medium" style={{ color: config.color }}>
          {config.label}
        </span>
        {fact.year_event && (
          <span className="text-xs text-[var(--muted)]">
            — {fact.year_event}
          </span>
        )}
      </div>

      <p className="text-lg text-[var(--foreground)] leading-relaxed">
        {fact.fact_text}
      </p>

      <div className="flex items-center gap-4 mt-6 text-xs text-[var(--muted)]">
        {fact.related_director && (
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {fact.related_director}
          </span>
        )}
        {fact.source && (
          <span>{fact.source}</span>
        )}
      </div>

      {fact.related_movie_id && (
        <div className="mt-4 pt-4 border-t border-[var(--card-border)]">
          <Link
            href={`/movie/${fact.related_movie_id}`}
            className="text-sm text-[var(--accent)] hover:underline flex items-center gap-1"
          >
            <Film className="w-3 h-3" />
            Voir le film dans notre catalogue
          </Link>
        </div>
      )}
    </div>
  )
}
