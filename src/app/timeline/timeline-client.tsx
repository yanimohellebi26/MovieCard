"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Film, Star } from "lucide-react"
import { periodLabel } from "@/lib/labels"
import { movementLabel, movementSlug } from "@/lib/movements"
import { cn } from "@/lib/utils/cn"
import type { Movie, Movement } from "@/types"

type MinimalMovie = Pick<Movie, "id" | "title" | "year" | "director" | "poster_url" | "movement" | "genre" | "country" | "imdb_rating">

interface DecadeData {
  readonly decade: number
  readonly movies: readonly MinimalMovie[]
}

interface TimelineClientProps {
  readonly decades: readonly DecadeData[]
  readonly movements: readonly Movement[]
}

const MOVEMENT_COLORS: Record<string, string> = {
  "german-expressionism": "#b91c1c",
  "soviet-montage": "#dc2626",
  "italian-neorealism": "#65a30d",
  "french-poetic-realism": "#7c3aed",
  "film-noir": "#475569",
  "nouvelle-vague": "#2563eb",
  "new-hollywood": "#d97706",
  "cinema-novo": "#059669",
  "japanese-new-wave": "#e11d48",
  "british-new-wave": "#0891b2",
  "new-german-cinema": "#c026d3",
  "hong-kong-new-wave": "#ea580c",
  "dogme-95": "#4f46e5",
  "korean-new-wave": "#0d9488",
  "third-cinema": "#78716c",
  "iranian-new-wave": "#b45309",
  "taiwanese-new-wave": "#16a34a",
  "mumblecore": "#6366f1",
  "afrofuturism": "#9333ea",
  "slow-cinema": "#64748b",
  "parallel-cinema": "#ca8a04",
  "cinematic-surrealism": "#be185d",
}

function getMovementColor(slug: string | null): string {
  if (!slug) return "var(--muted)"
  return MOVEMENT_COLORS[slug] ?? "var(--accent)"
}

// Parse movement period to start/end decades
function parseMovementPeriod(period: string): { start: number; end: number } {
  // Formats: "1920s-1930s", "1940s-1960s", "1959-present", "1995-2005"
  const match = period.match(/(\d{4})/)
  const startYear = match ? parseInt(match[1], 10) : 1920
  const start = Math.floor(startYear / 10) * 10

  const endMatch = period.match(/(\d{4})[^\d]*$/)
  if (period.includes("present") || period.includes("aujourd")) {
    return { start, end: 2020 }
  }
  const endYear = endMatch ? parseInt(endMatch[1], 10) : startYear + 20
  const end = Math.floor(endYear / 10) * 10

  return { start, end: Math.max(end, start) }
}

export function TimelineClient({ decades, movements }: TimelineClientProps) {
  const [selectedDecade, setSelectedDecade] = useState<number | null>(null)
  const [filterMovement, setFilterMovement] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const allDecades = decades.map((d) => d.decade)
  const minDecade = allDecades[0] ?? 1920
  const maxDecade = allDecades[allDecades.length - 1] ?? 2020

  const selectedData = selectedDecade
    ? decades.find((d) => d.decade === selectedDecade)
    : null

  const filteredMovies = selectedData
    ? filterMovement
      ? selectedData.movies.filter((m) => movementSlug(m.movement) === filterMovement)
      : selectedData.movies
    : []

  // Find movements active in selected decade
  const activeMovements = selectedDecade
    ? movements.filter((m) => {
        const { start, end } = parseMovementPeriod(m.period)
        return start <= selectedDecade && end >= selectedDecade
      })
    : []

  function scrollTimeline(direction: "left" | "right") {
    if (!scrollRef.current) return
    const amount = direction === "left" ? -300 : 300
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" })
  }

  return (
    <div className="space-y-6">
      {/* Movement filter bar */}
      {movements.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterMovement(null)}
            className={cn(
              "px-3 py-1 text-xs rounded-full border transition-colors",
              !filterMovement
                ? "bg-[var(--accent)] text-black border-[var(--accent)]"
                : "bg-transparent text-[var(--muted)] border-[var(--card-border)] hover:border-[var(--accent)]/40"
            )}
          >
            Tous
          </button>
          {movements.map((m) => (
            <button
              key={m.slug}
              onClick={() => setFilterMovement(filterMovement === m.slug ? null : m.slug)}
              className={cn(
                "px-3 py-1 text-xs rounded-full border transition-colors",
                filterMovement === m.slug
                  ? "text-white border-transparent"
                  : "bg-transparent text-[var(--muted)] border-[var(--card-border)] hover:border-[var(--accent)]/40"
              )}
              style={
                filterMovement === m.slug
                  ? { backgroundColor: getMovementColor(m.slug) }
                  : undefined
              }
            >
              {m.name_fr}
            </button>
          ))}
        </div>
      )}

      {/* Timeline ribbon */}
      <div className="relative">
        <button
          onClick={() => scrollTimeline("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-[var(--background)]/90 border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          aria-label="Décennies précédentes"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          className="overflow-x-auto scrollbar-thin px-8 pb-2"
        >
          <div className="flex items-end gap-0 min-w-max">
            {decades.map(({ decade, movies: decadeMovies }) => {
              const isSelected = selectedDecade === decade
              const movieCount = filterMovement
                ? decadeMovies.filter((m) => movementSlug(m.movement) === filterMovement).length
                : decadeMovies.length
              const barHeight = Math.max(24, Math.min(160, movieCount * 4))

              // Movements active in this decade
              const decadeMovements = movements.filter((m) => {
                const { start, end } = parseMovementPeriod(m.period)
                return start <= decade && end >= decade
              })

              return (
                <button
                  key={decade}
                  onClick={() => setSelectedDecade(isSelected ? null : decade)}
                  className="flex flex-col items-center group relative"
                  style={{ minWidth: 72 }}
                >
                  {/* Movement dots */}
                  <div className="flex gap-0.5 mb-1 h-3">
                    {decadeMovements.slice(0, 5).map((m) => (
                      <div
                        key={m.slug}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: getMovementColor(m.slug) }}
                        title={m.name_fr}
                      />
                    ))}
                  </div>

                  {/* Bar */}
                  <motion.div
                    className={cn(
                      "w-10 rounded-t-md transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--card-border)] group-hover:bg-[var(--accent)]/50"
                    )}
                    initial={{ height: 0 }}
                    animate={{ height: barHeight }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />

                  {/* Count label */}
                  <span className={cn(
                    "text-[10px] mt-1 font-medium",
                    isSelected ? "text-[var(--accent)]" : "text-[var(--muted)]"
                  )}>
                    {movieCount}
                  </span>

                  {/* Decade label */}
                  <span className={cn(
                    "text-xs font-semibold mt-0.5",
                    isSelected ? "text-[var(--foreground)]" : "text-[var(--muted)]"
                  )}>
                    {decade}
                  </span>

                  {/* Tick on axis */}
                  <div className={cn(
                    "w-px h-2 mt-0.5",
                    isSelected ? "bg-[var(--accent)]" : "bg-[var(--card-border)]"
                  )} />
                </button>
              )
            })}
          </div>

          {/* Axis line */}
          <div className="h-px bg-[var(--card-border)] mx-8 -mt-0.5" />
        </div>

        <button
          onClick={() => scrollTimeline("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-[var(--background)]/90 border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          aria-label="Décennies suivantes"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Movement lanes for selected decade */}
      <AnimatePresence mode="wait">
        {selectedDecade && activeMovements.length > 0 && (
          <motion.div
            key={`movements-${selectedDecade}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <h3 className="text-sm font-semibold text-[var(--muted)] mb-2">
              Mouvements actifs dans les années {selectedDecade}
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeMovements.map((m) => (
                <Link
                  key={m.slug}
                  href={`/movements/${m.slug}`}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors hover:opacity-80"
                  style={{
                    borderColor: getMovementColor(m.slug),
                    color: getMovementColor(m.slug),
                  }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: getMovementColor(m.slug) }}
                  />
                  {m.name_fr}
                  <span className="text-[var(--muted)]">({periodLabel(m.period)})</span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected decade films grid */}
      <AnimatePresence mode="wait">
        {selectedDecade && (
          <motion.div
            key={`films-${selectedDecade}-${filterMovement}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[var(--foreground)]">
                Années {selectedDecade}
                {filterMovement && (
                  <span className="text-sm font-normal text-[var(--muted)] ml-2">
                    — {movements.find((m) => m.slug === filterMovement)?.name_fr}
                  </span>
                )}
              </h2>
              <span className="text-sm text-[var(--muted)]">
                {filteredMovies.length} film{filteredMovies.length !== 1 ? "s" : ""}
              </span>
            </div>

            {filteredMovies.length === 0 ? (
              <p className="text-center py-8 text-[var(--muted)]">
                Aucun film dans cette sélection.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredMovies.map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movie/${movie.id}`}
                    className="group"
                  >
                    <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] group-hover:border-[var(--accent)]/40 transition-colors">
                      {movie.poster_url ? (
                        <img
                          src={movie.poster_url}
                          alt={movie.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Film className="w-8 h-8 text-[var(--muted)]" />
                        </div>
                      )}

                      {/* Movement indicator */}
                      {movie.movement && (
                        <div
                          className="absolute top-2 left-2 w-3 h-3 rounded-full border-2 border-white/50"
                          style={{ backgroundColor: getMovementColor(movementSlug(movie.movement)) }}
                          title={movementLabel(movie.movement)}
                        />
                      )}

                      {/* Rating badge */}
                      {movie.imdb_rating && (
                        <div className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-black/70 text-xs">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                          <span className="text-white font-medium">{movie.imdb_rating}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2">
                      <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
                        {movie.title}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {movie.director} · {movie.year}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Default state: overview stats */}
      {!selectedDecade && (
        <div className="text-center py-12">
          <p className="text-[var(--muted)]">
            Choisissez une décennie pour voir ses films et ses mouvements.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-[var(--foreground)]">
                {decades.reduce((sum, d) => sum + d.movies.length, 0)}
              </p>
              <p className="text-[var(--muted)]">films</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[var(--foreground)]">
                {decades.length}
              </p>
              <p className="text-[var(--muted)]">décennies</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[var(--foreground)]">
                {movements.length}
              </p>
              <p className="text-[var(--muted)]">mouvements</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
