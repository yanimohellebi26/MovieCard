"use client"

import { useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Dices } from "lucide-react"
import type { Movie } from "@/types"

interface FilmRouletteProps {
  readonly onResult: (movie: Movie) => void
  readonly filters?: Record<string, string | number | undefined>
}

const ROULETTE_ITEMS = [
  "Action", "Drama", "Comedy", "Thriller", "Sci-Fi",
  "Horror", "Romance", "Animation", "Documentary", "Western",
  "Noir", "Musical", "War", "Adventure", "Mystery",
]

export function FilmRoulette({ onResult, filters }: FilmRouletteProps) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)
  const [resultMovie, setResultMovie] = useState<Movie | null>(null)
  const spinIndexRef = useRef(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const spin = useCallback(async () => {
    if (isSpinning) return
    setIsSpinning(true)
    setResultMovie(null)
    setSelectedGenre(null)

    // Animate through genres quickly, then slow down
    let speed = 50
    let ticks = 0
    const maxTicks = 30

    const tick = () => {
      spinIndexRef.current = (spinIndexRef.current + 1) % ROULETTE_ITEMS.length
      setSelectedGenre(ROULETTE_ITEMS[spinIndexRef.current])
      ticks++

      if (ticks < maxTicks) {
        // Gradually slow down
        speed = 50 + (ticks / maxTicks) * 200
        intervalRef.current = setTimeout(tick, speed)
      } else {
        // Done spinning — fetch a real suggestion
        fetchMovie()
      }
    }

    intervalRef.current = setTimeout(tick, speed)

    async function fetchMovie() {
      try {
        const response = await fetch("/api/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filters }),
        })

        if (!response.ok) throw new Error("Suggestion error")

        const data = await response.json()
        const movie = data.movie as Movie

        // Show the movie's genre as the "landing" genre
        if (movie.genre.length > 0) {
          setSelectedGenre(movie.genre[0])
        }

        // Brief pause, then reveal
        setTimeout(() => {
          setResultMovie(movie)
          setIsSpinning(false)
          onResult(movie)
        }, 500)
      } catch {
        setIsSpinning(false)
        setSelectedGenre(null)
      }
    }
  }, [isSpinning, filters, onResult])

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Roulette wheel visual */}
      <div className="relative w-48 h-48">
        {/* Outer ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-[var(--accent)]"
          animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
          transition={
            isSpinning
              ? { duration: 1, repeat: Infinity, ease: "linear" }
              : { duration: 0.3 }
          }
        >
          {/* Tick marks */}
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="absolute w-1 h-3 bg-[var(--accent)] rounded-full"
              style={{
                top: "50%",
                left: "50%",
                transform: `rotate(${i * 30}deg) translateY(-90px) translateX(-50%)`,
                transformOrigin: "0 0",
              }}
            />
          ))}
        </motion.div>

        {/* Center display */}
        <div className="absolute inset-4 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedGenre ?? "idle"}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.1 }}
              className="text-center px-2"
            >
              {selectedGenre ? (
                <span className="text-sm font-bold text-[var(--accent)]">
                  {selectedGenre}
                </span>
              ) : (
                <Dices className="w-7 h-7 text-[var(--muted)]" />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pointer */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent border-t-[var(--accent)]" />
      </div>

      {/* Spin button */}
      <button
        onClick={spin}
        disabled={isSpinning}
        className="px-8 py-3 rounded-full bg-[var(--accent)] text-black font-bold text-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSpinning ? "Spinning..." : "Spin the roulette!"}
      </button>

      {/* Result movie title peek */}
      <AnimatePresence>
        {resultMovie && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[var(--foreground)] font-semibold text-lg text-center"
          >
            {resultMovie.title} ({resultMovie.year})
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
