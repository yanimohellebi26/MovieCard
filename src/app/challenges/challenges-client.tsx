"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Trophy, Clock, CheckCircle, Film, Calendar } from "lucide-react"
import { cn } from "@/lib/utils/cn"
import type { Challenge, UserChallenge, Movie } from "@/types"

interface ChallengesClientProps {
  readonly activeChallenges: readonly Challenge[]
  readonly pastChallenges: readonly Challenge[]
  readonly movieMap: Readonly<Record<string, Movie>>
  readonly userProgressMap: Readonly<Record<string, UserChallenge>>
  readonly watchedMovieIds: readonly string[]
  readonly isLoggedIn: boolean
}

type Tab = "active" | "past"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function daysRemaining(endDate: string): number {
  const diff = new Date(endDate).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

export function ChallengesClient({
  activeChallenges,
  pastChallenges,
  movieMap,
  userProgressMap,
  watchedMovieIds,
  isLoggedIn,
}: ChallengesClientProps) {
  const [tab, setTab] = useState<Tab>(activeChallenges.length > 0 ? "active" : "past")
  const watchedSet = new Set(watchedMovieIds)

  const challenges = tab === "active" ? activeChallenges : pastChallenges

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg p-1 w-fit">
        {(["active", "past"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-4 py-1.5 text-sm rounded-md transition-colors",
              tab === t
                ? "bg-[var(--accent)] text-black font-medium"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {t === "active" ? `En cours (${activeChallenges.length})` : `Passés (${pastChallenges.length})`}
          </button>
        ))}
      </div>

      {/* Challenge list */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="space-y-6"
        >
          {challenges.length === 0 ? (
            <div className="text-center py-12 text-[var(--muted)]">
              {tab === "active"
                ? "Aucun défi en cours. Les défis passés restent faisables."
                : "Aucun défi passé."}
            </div>
          ) : (
            challenges.map((challenge) => {
              const progress = userProgressMap[challenge.id]
              const completedIds = new Set(progress?.completed_movie_ids ?? [])
              // Auto-detect watched films in this challenge
              const watchedInChallenge = challenge.movie_ids.filter(
                (id) => watchedSet.has(id) || completedIds.has(id)
              )
              const totalFilms = challenge.movie_ids.length
              const pct = totalFilms > 0 ? (watchedInChallenge.length / totalFilms) * 100 : 0
              const isCompleted = watchedInChallenge.length >= totalFilms
              const remaining = tab === "active" ? daysRemaining(challenge.ends_at) : 0

              return (
                <div
                  key={challenge.id}
                  className={cn(
                    "bg-[var(--card-bg)] border rounded-2xl p-6 transition-colors",
                    isCompleted
                      ? "border-[var(--accent)]/40"
                      : "border-[var(--card-border)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        ) : (
                          <Trophy className="w-5 h-5 text-[var(--accent)]" />
                        )}
                        <h2 className="text-lg font-bold text-[var(--foreground)]">
                          {challenge.title_fr}
                        </h2>
                      </div>
                      <p className="text-sm text-[var(--muted)] mb-4">
                        {challenge.description}
                      </p>
                    </div>

                    {tab === "active" && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--muted)] shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        {remaining} jour{remaining !== 1 ? "s" : ""} restant{remaining !== 1 ? "s" : ""}
                      </div>
                    )}

                    {tab === "past" && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--muted)] shrink-0">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(challenge.ends_at)}
                      </div>
                    )}
                  </div>

                  {/* Progress bar */}
                  {isLoggedIn && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1">
                        <span>{watchedInChallenge.length}/{totalFilms} films</span>
                        <span>{Math.round(pct)} %</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--card-border)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Film cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {challenge.movie_ids.map((movieId) => {
                      const movie = movieMap[movieId]
                      if (!movie) return null
                      const isWatched = watchedSet.has(movieId) || completedIds.has(movieId)

                      return (
                        <Link
                          key={movieId}
                          href={`/movie/${movieId}`}
                          className="group relative"
                        >
                          <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] group-hover:border-[var(--accent)]/40 transition-colors">
                            {movie.poster_url ? (
                              <img
                                src={movie.poster_url}
                                alt={movie.title}
                                className={cn(
                                  "w-full h-full object-cover transition-all duration-300",
                                  isWatched ? "brightness-50" : "group-hover:scale-105"
                                )}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Film className="w-8 h-8 text-[var(--muted)]" />
                              </div>
                            )}
                            {isWatched && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <CheckCircle className="w-8 h-8 text-green-400" />
                              </div>
                            )}
                          </div>
                          <p className="text-xs text-[var(--muted)] mt-1 line-clamp-1">
                            {movie.title}
                          </p>
                        </Link>
                      )
                    })}
                  </div>

                  {/* Badge reward indicator */}
                  {challenge.badge_key && (
                    <div className="mt-4 pt-3 border-t border-[var(--card-border)] flex items-center gap-2 text-xs text-[var(--muted)]">
                      <Trophy className="w-3.5 h-3.5 text-[var(--accent)]" />
                      Un badge à gagner en voyant tous les films
                    </div>
                  )}
                </div>
              )
            })
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
