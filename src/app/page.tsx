"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowLeft, ArrowRight, BookOpen, Users, Clapperboard, Library } from "lucide-react"
import { genreLabel } from "@/lib/labels"
import { useAuth } from "@/lib/hooks/use-auth"
import { useSuggestion } from "@/lib/hooks/use-suggestion"
import { SuggestionButton } from "@/components/movie/suggestion-button"
import { MovieReveal } from "@/components/movie/movie-reveal"
import { MovieFilters } from "@/components/movie/movie-filters"
import { PosterMarquee } from "@/components/home/poster-marquee"

const DEFAULT_GENRES = [
  "Drama", "Thriller", "Animation", "Comedy",
  "Sci-Fi", "Crime", "Romance", "Action",
]

const SUBTITLE_TEXT = "341 films du cinéma mondial. Le tirage favorise les genres, les pays et les décennies que vous n'avez pas encore explorés. Chaque film vu donne une carte à collectionner."

const EDUCATION_CARDS = [
  {
    href: "/catalog",
    icon: Library,
    title: "Catalogue",
    desc: "341 films, de 1920 à aujourd'hui",
  },
  {
    href: "/movements",
    icon: BookOpen,
    title: "Mouvements",
    desc: "22 courants, du muet à la vague roumaine",
  },
  {
    href: "/directors",
    icon: Users,
    title: "Réalisateurs",
    desc: "196 cinéastes, leur style et leurs films au catalogue",
  },
]

function useTypingEffect(text: string, speed: number = 30, delay: number = 600) {
  const [displayed, setDisplayed] = useState("")
  const [done, setDone] = useState(false)

  useEffect(() => {
    let i = 0
    setDisplayed("")
    setDone(false)

    const startTimeout = setTimeout(() => {
      const interval = setInterval(() => {
        i++
        if (i <= text.length) {
          setDisplayed(text.slice(0, i))
        } else {
          setDone(true)
          clearInterval(interval)
        }
      }, speed)
      return () => clearInterval(interval)
    }, delay)

    return () => clearTimeout(startTimeout)
  }, [text, speed, delay])

  return { displayed, done }
}

export default function Home() {
  const { user } = useAuth()
  const { movie, isLoading, error, suggest, skip, accept, reset } = useSuggestion()
  const { displayed: typedSubtitle, done: typingDone } = useTypingEffect(SUBTITLE_TEXT, 25, 700)

  const [genres, setGenres] = useState<string[]>([])
  const [countries, setCountries] = useState<string[]>([])
  const [filters, setFilters] = useState<{
    genre?: string
    country?: string
    maxRuntime?: number
    decade?: string
  }>({})
  const [stats, setStats] = useState<{ watched: number; streak: number } | null>(null)
  const [activeGenre, setActiveGenre] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/movies/meta")
      .then((r) => r.json())
      .then((data) => {
        if (data.genres) setGenres(data.genres)
        if (data.countries) setCountries(data.countries)
      })
      .catch(() => {})

    if (user) {
      fetch("/api/user-movies")
        .then((r) => r.json())
        .then((data) => {
          const watched = (data.userMovies ?? []).filter(
            (um: { status: string }) => um.status === "watched"
          ).length
          setStats({ watched, streak: 0 })
        })
        .catch(() => {})
    }
  }, [user])

  const handleSuggest = useCallback(() => {
    if (!user) {
      window.location.href = "/login?redirect=/"
      return
    }
    suggest(filters)
  }, [user, filters, suggest])

  const handleAccept = useCallback(() => {
    accept()
  }, [accept])

  const handleSkip = useCallback(() => {
    skip()
  }, [skip])

  const handleGenreClick = useCallback(
    (genre: string) => {
      if (!user) {
        window.location.href = "/login?redirect=/"
        return
      }
      setActiveGenre(genre)
      setFilters({ genre })
      suggest({ genre })
    },
    [user, suggest]
  )

  const displayGenres = genres.length > 0 ? genres.slice(0, 8) : DEFAULT_GENRES

  // Spring scatter animation for genre pills
  const scatterVariants = {
    hidden: { opacity: 0, scale: 0.3, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 260,
        damping: 20,
        delay: 0.6 + i * 0.06,
      },
    }),
  }

  return (
    <div className="relative flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center overflow-hidden">
      {/* Poster marquee background */}
      <PosterMarquee />

      {/* Dark gradient overlay for readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--background)]/90 via-[var(--background)]/50 to-[var(--background)]/90" />
      <div className="pointer-events-none absolute inset-0 bg-radial-[ellipse_at_center] from-transparent via-transparent to-[var(--background)]/70" />

      <div className="relative z-10 flex flex-col items-center w-full max-w-2xl px-4 py-16">
        {movie ? (
          /* ─── Movie Reveal State ─── */
          <>
            <MovieReveal movie={movie} onAccept={handleAccept} onSkip={handleSkip} />
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              onClick={reset}
              className="mt-6 text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 inline-block mr-1" />
              Retour
            </motion.button>
          </>
        ) : (
          /* ─── Home State ─── */
          <>
            {/* Title section — asymmetric staggered layout */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="relative text-center mb-2"
            >
              {/* Decorative film-frame SVG */}
              <motion.div
                initial={{ opacity: 0, rotate: -12 }}
                animate={{ opacity: 0.08, rotate: -8 }}
                transition={{ delay: 0.3, duration: 1 }}
                className="absolute -top-8 -left-12 w-24 h-24 pointer-events-none hidden sm:block"
              >
                <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--accent)]">
                  <rect x="10" y="10" width="80" height="80" rx="4" />
                  <rect x="10" y="10" width="80" height="12" />
                  <rect x="10" y="78" width="80" height="12" />
                  {[18, 30, 42, 54, 66, 78].map((x) => (
                    <rect key={x} x={x} y="13" width="6" height="6" rx="1" />
                  ))}
                  {[18, 30, 42, 54, 66, 78].map((x) => (
                    <rect key={`b-${x}`} x={x} y="81" width="6" height="6" rx="1" />
                  ))}
                </svg>
              </motion.div>

              <h1 className="font-display text-5xl sm:text-7xl text-[var(--foreground)]">
                On regarde quoi ce soir<span className="text-[var(--accent)]"> ?</span>
              </h1>
            </motion.div>

            {/* Typing subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-[var(--muted)] text-center mb-8 max-w-md min-h-[3rem]"
            >
              <span>{typedSubtitle}</span>
              {!typingDone && (
                <span className="typing-cursor" />
              )}
            </motion.p>

            {/* CTA area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="w-full flex flex-col items-center gap-5"
            >
              <SuggestionButton onClick={handleSuggest} isLoading={isLoading} />

              {error && (
                <p className="text-sm text-red-400 bg-red-950/30 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <MovieFilters
                genres={genres}
                countries={countries}
                onFiltersChange={setFilters}
              />
            </motion.div>

            {/* Genre quick-access pills with spring scatter */}
            {displayGenres.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="mt-10 flex flex-col items-center gap-3"
              >
                <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
                  Tirer dans un genre
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {displayGenres.map((genre, i) => (
                    <motion.button
                      key={genre}
                      type="button"
                      custom={i}
                      variants={scatterVariants}
                      initial="hidden"
                      animate="visible"
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleGenreClick(genre)}
                      className={`genre-pill px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/30 transition-all ${
                        activeGenre === genre ? "genre-pill-active" : ""
                      }`}
                    >
                      {genreLabel(genre)}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Education section — Cinephile Builder */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
              className="mt-12 w-full"
            >
              <p className="text-xs uppercase tracking-widest text-[var(--muted)] text-center mb-4">
                Apprendre le cinéma
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {EDUCATION_CARDS.map((card) => (
                  <Link
                    key={card.href}
                    href={card.href}
                    className="group flex items-start gap-3 p-3 rounded-xl bg-[var(--card-bg)]/60 border border-[var(--card-border)] hover:border-[var(--accent)]/30 hover:bg-[var(--card-bg)] transition-all"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                      <card.icon className="w-4 h-4 text-[var(--accent)]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                        {card.title}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-0.5">{card.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Quick stats for authenticated users */}
            {user && stats && stats.watched > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="mt-8 flex items-center gap-4 text-sm text-[var(--muted)]"
              >
                <Link
                  href="/collection"
                  className="flex items-center gap-1.5 hover:text-[var(--foreground)] transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                  <strong className="text-[var(--foreground)]">{stats.watched}</strong>
                  {stats.watched === 1 ? "film vu" : "films vus"}
                </Link>
                {stats.streak > 0 && (
                  <>
                    <span className="text-[var(--card-border)]">·</span>
                    <Link
                      href="/progress"
                      className="flex items-center gap-1 hover:text-[var(--foreground)] transition-colors"
                    >
                      <strong className="text-[var(--foreground)]">{stats.streak}</strong>
                      {stats.streak === 1 ? "semaine" : "semaines"}
                    </Link>
                  </>
                )}
              </motion.div>
            )}

            {/* Not logged in — subtle prompt */}
            {!user && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="mt-10"
              >
                <Link
                  href="/login"
                  className="text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                >
                  Se connecter pour garder sa collection
                  <ArrowRight className="w-4 h-4 inline-block ml-1" />
                </Link>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
