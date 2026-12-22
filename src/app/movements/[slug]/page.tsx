import { createClient } from "@/lib/supabase/server"
import { getMovementBySlug, getMovements } from "@/lib/supabase/queries/movements"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Calendar, Globe, Users, Lightbulb, ArrowRight } from "lucide-react"
import type { Movie } from "@/types"
import { AiNotice } from "@/components/ui/ai-notice"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  try {
    const movement = await getMovementBySlug(supabase, slug)
    if (!movement) return { title: "Mouvement introuvable | MovieCard" }

    return {
      title: `${movement.name} | MovieCard`,
      description: movement.description.slice(0, 160),
    }
  } catch {
    return { title: "Mouvement | MovieCard" }
  }
}

export default async function MovementDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  let movement
  try {
    movement = await getMovementBySlug(supabase, slug)
  } catch {
    notFound()
  }

  if (!movement) notFound()

  // Fetch movies in this movement
  let movementMovies: Movie[] = []
  try {
    const { data } = await supabase
      .from("movies")
      .select("*")
      .eq("movement", movement.slug)
      .order("year", { ascending: true })

    movementMovies = (data ?? []) as Movie[]
  } catch {
    // movies table might not have movement column yet
  }

  // Fetch all movements for "related" sidebar
  let allMovements: Awaited<ReturnType<typeof getMovements>> = []
  try {
    allMovements = await getMovements(supabase)
  } catch {
    allMovements = []
  }

  const relatedMovements = allMovements.filter((m) =>
    m.slug !== movement.slug && (
      movement.influenced_by.includes(m.slug) ||
      movement.influenced.includes(m.slug) ||
      m.country.some((c) => movement.country.includes(c))
    )
  ).slice(0, 4)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        href="/movements"
        className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Tous les mouvements
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[var(--foreground)]">
          {movement.name}
        </h1>
        {movement.name_fr !== movement.name && (
          <p className="text-lg text-[var(--muted)] font-display mt-1">
            {movement.name_fr}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {movement.period}
          </span>
          <span className="flex items-center gap-1.5">
            <Globe className="w-4 h-4" />
            {movement.country.join(", ")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          <AiNotice />

          {/* Description */}
          <section>
            <p className="text-[var(--foreground)] leading-relaxed whitespace-pre-line">
              {movement.description}
            </p>
          </section>

          {/* Key characteristics */}
          {movement.key_characteristics.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[var(--accent)]" />
                Caracteristiques cles
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {movement.key_characteristics.map((char) => (
                  <div
                    key={char}
                    className="px-3 py-2 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] text-sm text-[var(--foreground)]"
                  >
                    {char}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Historical context */}
          {movement.historical_context && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Contexte historique
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-line">
                {movement.historical_context}
              </p>
            </section>
          )}

          {/* Cultural impact */}
          {movement.cultural_impact && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Impact culturel
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-line">
                {movement.cultural_impact}
              </p>
            </section>
          )}

          {/* Movies in this movement */}
          {movementMovies.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Films du mouvement
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {movementMovies.map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movie/${movie.id}`}
                    className="group p-3 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)]/30 transition-all"
                  >
                    <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
                      {movie.title}
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      {movie.director}, {movie.year}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Key directors */}
          {movement.key_directors.length > 0 && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent)]" />
                Realisateurs cles
              </h3>
              <ul className="space-y-2">
                {movement.key_directors.map((director) => (
                  <li key={director} className="text-sm text-[var(--muted)]">
                    {director}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Influences */}
          {(movement.influenced_by.length > 0 || movement.influenced.length > 0) && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3">
                Influences
              </h3>

              {movement.influenced_by.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-[var(--muted)] mb-1">Influence par</p>
                  <div className="flex flex-wrap gap-1.5">
                    {movement.influenced_by.map((inf) => (
                      <span
                        key={inf}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[var(--muted)]"
                      >
                        {inf}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {movement.influenced.length > 0 && (
                <div>
                  <p className="text-xs text-[var(--muted)] mb-1">A influence</p>
                  <div className="flex flex-wrap gap-1.5">
                    {movement.influenced.map((inf) => (
                      <span
                        key={inf}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)]"
                      >
                        {inf}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Related movements */}
          {relatedMovements.length > 0 && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3">
                Mouvements lies
              </h3>
              <ul className="space-y-2">
                {relatedMovements.map((m) => (
                  <li key={m.id}>
                    <Link
                      href={`/movements/${m.slug}`}
                      className="flex items-center justify-between text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>{m.name}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
