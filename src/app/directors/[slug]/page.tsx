import { createClient } from "@/lib/supabase/server"
import { getDirectorBySlug } from "@/lib/supabase/queries/directors"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, MapPin, Calendar, Quote, Palette,
  Film, Award, Users, Lightbulb, ArrowRight,
} from "lucide-react"
import type { Movie } from "@/types"
import { genreLabel, joinLabels } from "@/lib/labels"
import { movementLabel } from "@/lib/movements"
import { AiNotice } from "@/components/ui/ai-notice"

interface Props {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  try {
    const director = await getDirectorBySlug(supabase, slug)
    if (!director) return { title: "Cinéaste introuvable | MovieCard" }

    return {
      title: `${director.name} | MovieCard`,
      description: director.biography?.slice(0, 160) ?? `Profil de ${director.name}`,
    }
  } catch {
    return { title: "Cinéaste | MovieCard" }
  }
}

export default async function DirectorDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  let director
  try {
    director = await getDirectorBySlug(supabase, slug)
  } catch {
    notFound()
  }

  if (!director) notFound()

  // Fetch this director's movies from our catalog
  let directorMovies: Movie[] = []
  try {
    const { data } = await supabase
      .from("movies")
      .select("*")
      .eq("director", director.name)
      .order("year", { ascending: true })

    directorMovies = (data ?? []) as Movie[]
  } catch {
    // ok
  }

  const lifeSpan = director.birth_year
    ? `${director.birth_year}${director.death_year ? ` - ${director.death_year}` : ""}`
    : null

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        href="/directors"
        className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Tous les réalisateurs
      </Link>

      {/* Header */}
      <div className="flex items-start gap-5 mb-8">
        <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] font-bold text-2xl">
          {director.name.split(" ").pop()?.[0] ?? "?"}
        </div>

        <div>
          <h1 className="text-4xl font-bold text-[var(--foreground)]">
            {director.name}
          </h1>

          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-[var(--muted)]">
            {lifeSpan && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {lifeSpan}
              </span>
            )}
            {director.nationality.length > 0 && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {director.nationality.join(", ")}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <AiNotice />
      </div>

      {/* Quote */}
      {director.quote && (
        <blockquote className="mb-8 pl-4 border-l-2 border-[var(--accent)]/40">
          <div className="flex items-start gap-2">
            <Quote className="w-4 h-4 text-[var(--accent)] mt-1 flex-shrink-0" />
            <p className="text-[var(--foreground)] italic font-display text-lg leading-relaxed">
              {director.quote}
            </p>
          </div>
        </blockquote>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Biography */}
          {director.biography && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Biographie
              </h2>
              <p className="text-[var(--foreground)] leading-relaxed whitespace-pre-line text-sm">
                {director.biography}
              </p>
            </section>
          )}

          {/* Visual style */}
          {director.visual_style && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Palette className="w-5 h-5 text-[var(--accent)]" />
                Style visuel
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                {director.visual_style}
              </p>
            </section>
          )}

          {/* Signature techniques */}
          {director.signature_techniques.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[var(--accent)]" />
                Techniques
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {director.signature_techniques.map((tech) => (
                  <div
                    key={tech}
                    className="px-3 py-2 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] text-sm text-[var(--foreground)]"
                  >
                    {tech}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recurring themes */}
          {director.recurring_themes.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Thèmes récurrents
              </h2>
              <div className="flex flex-wrap gap-2">
                {director.recurring_themes.map((theme) => (
                  <span
                    key={theme}
                    className="text-sm px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20"
                  >
                    {theme}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Filmography from our catalog */}
          {directorMovies.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Film className="w-5 h-5 text-[var(--accent)]" />
                Au catalogue ({directorMovies.length} film{directorMovies.length > 1 ? "s" : ""})
              </h2>
              <div className="space-y-2">
                {directorMovies.map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movie/${movie.id}`}
                    className="group flex items-center justify-between p-3 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)]/30 transition-all"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                        {movie.title}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        {movie.year}
                        {movie.genre.length > 0 && ` / ${joinLabels(movie.genre.slice(0, 2), genreLabel)}`}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Awards */}
          {director.awards.length > 0 && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--accent)]" />
                Récompenses
              </h3>
              <ul className="space-y-2">
                {director.awards.map((award) => (
                  <li key={award} className="text-sm text-[var(--muted)]">
                    {award}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Key collaborators */}
          {director.key_collaborators.length > 0 && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent)]" />
                Collaborations
              </h3>
              <ul className="space-y-2">
                {director.key_collaborators.map((collab) => (
                  <li key={collab} className="text-sm text-[var(--muted)]">
                    {collab}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Influences */}
          {(director.influences.length > 0 || director.influenced.length > 0) && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3">
                Influences
              </h3>

              {director.influences.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-[var(--muted)] mb-1">Influences reçues</p>
                  <div className="flex flex-wrap gap-1.5">
                    {director.influences.map((inf) => (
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

              {director.influenced.length > 0 && (
                <div>
                  <p className="text-xs text-[var(--muted)] mb-1">A influencé</p>
                  <div className="flex flex-wrap gap-1.5">
                    {director.influenced.map((inf) => (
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

          {/* Movements */}
          {director.movement_slugs.length > 0 && (
            <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] p-4">
              <h3 className="text-sm font-bold text-[var(--foreground)] mb-3">
                Mouvements
              </h3>
              <div className="flex flex-wrap gap-2">
                {director.movement_slugs.map((slug) => (
                  <Link
                    key={slug}
                    href={`/movements/${slug}`}
                    className="text-xs px-2 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors"
                  >
                    {movementLabel(slug)}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
