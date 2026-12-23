import { createClient } from "@/lib/supabase/server"
import { getJourneyBySlug, getJourneySteps } from "@/lib/supabase/queries/journeys"
import { getMoviesByIds } from "@/lib/supabase/queries/movies"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Clock, BookOpen, Check, Play, Lock } from "lucide-react"
import { formatRuntime } from "@/lib/utils/format"
import { cn } from "@/lib/utils/cn"
import type { Difficulty } from "@/types"

interface Props {
  readonly params: Promise<{ slug: string }>
}

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string }> = {
  beginner: { label: "Débutant", color: "#22c55e" },
  intermediate: { label: "Intermédiaire", color: "#f59e0b" },
  advanced: { label: "Avancé", color: "#ef4444" },
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  try {
    const journey = await getJourneyBySlug(supabase, slug)
    if (!journey) return { title: "Parcours introuvable | MovieCard" }
    return {
      title: `${journey.title_fr} | MovieCard`,
      description: journey.description.slice(0, 160),
    }
  } catch {
    return { title: "Parcours | MovieCard" }
  }
}

export default async function JourneyDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  let journey
  try {
    journey = await getJourneyBySlug(supabase, slug)
  } catch {
    notFound()
  }
  if (!journey) notFound()

  const steps = await getJourneySteps(supabase, journey.id)
  const movieIds = steps.map((s) => s.movie_id)
  const movies = movieIds.length > 0 ? await getMoviesByIds(supabase, movieIds) : []
  const movieMap = new Map(movies.map((m) => [m.id, m]))

  // Get user progress
  const { data: { user } } = await supabase.auth.getUser()
  let userJourney: { current_step: number; completed_at: string | null } | null = null
  let watchedMovieIds = new Set<string>()

  if (user) {
    const { data: uj } = await supabase
      .from("user_journeys")
      .select("current_step, completed_at")
      .eq("user_id", user.id)
      .eq("journey_id", journey.id)
      .single()
    userJourney = uj

    const { data: watched } = await supabase
      .from("user_movies")
      .select("movie_id")
      .eq("user_id", user.id)
      .eq("status", "watched")
      .in("movie_id", movieIds)

    watchedMovieIds = new Set((watched ?? []).map((w) => w.movie_id))
  }

  const diffConfig = DIFFICULTY_CONFIG[journey.difficulty as Difficulty]
  const completedSteps = steps.filter((s) => watchedMovieIds.has(s.movie_id)).length
  const progressPct = steps.length > 0 ? Math.round((completedSteps / steps.length) * 100) : 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        href="/journeys"
        className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Tous les parcours
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{ color: diffConfig.color, backgroundColor: `${diffConfig.color}15` }}
          >
            {diffConfig.label}
          </span>
          {journey.estimated_hours && (
            <span className="text-xs text-[var(--muted)] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              environ {journey.estimated_hours} h
            </span>
          )}
          <span className="text-xs text-[var(--muted)]">
            {steps.length} film{steps.length > 1 ? "s" : ""}
          </span>
        </div>

        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          {journey.title_fr}
        </h1>
        <p className="text-[var(--muted)] mt-2 leading-relaxed">
          {journey.description}
        </p>

        {/* Progress bar */}
        {user && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1">
              <span>{completedSteps}/{steps.length} films vus</span>
              <span>{progressPct} %</span>
            </div>
            <div className="h-2 bg-[var(--card-bg)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Steps */}
      <div className="space-y-0">
        {steps.map((step, i) => {
          const movie = movieMap.get(step.movie_id)
          if (!movie) return null

          const isWatched = watchedMovieIds.has(step.movie_id)
          const isNext = !isWatched && (i === 0 || watchedMovieIds.has(steps[i - 1]?.movie_id))

          return (
            <div key={step.id} className="relative">
              {/* Connector line */}
              {i > 0 && (
                <div className="absolute left-5 -top-4 w-0.5 h-4 bg-[var(--card-border)]" />
              )}

              {/* Transition text */}
              {step.transition_text && i > 0 && (
                <div className="ml-12 mb-3 mt-2">
                  <p className="text-xs text-[var(--accent)] italic leading-relaxed">
                    {step.transition_text}
                  </p>
                </div>
              )}

              <div
                className={cn(
                  "flex gap-4 p-4 rounded-xl border transition-all",
                  isWatched
                    ? "border-green-500/20 bg-green-500/5"
                    : isNext
                      ? "border-[var(--accent)]/30 bg-[var(--accent)]/5"
                      : "border-[var(--card-border)] bg-[var(--card-bg)]"
                )}
              >
                {/* Step number */}
                <div
                  className={cn(
                    "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold",
                    isWatched
                      ? "bg-green-500/20 text-green-400"
                      : isNext
                        ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                        : "bg-[var(--card-border)]/50 text-[var(--muted)]"
                  )}
                >
                  {isWatched ? <Check className="w-4 h-4" /> : i + 1}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[var(--foreground)]">
                        {movie.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        {movie.director}, {movie.year}
                        {movie.runtime && `, ${formatRuntime(movie.runtime)}`}
                      </p>
                    </div>

                    <Link
                      href={`/movie/${movie.id}`}
                      className={cn(
                        "flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                        isNext
                          ? "bg-[var(--accent)] text-black hover:bg-[var(--accent-light)]"
                          : "bg-white/5 text-[var(--muted)] hover:text-[var(--foreground)]"
                      )}
                    >
                      {isWatched ? "Revoir" : isNext ? "Regarder" : "Voir"}
                    </Link>
                  </div>

                  {step.intro_text && (
                    <p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">
                      {step.intro_text}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
