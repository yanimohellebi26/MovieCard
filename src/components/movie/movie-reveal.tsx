"use client"

import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { Clapperboard, Star, Play } from "lucide-react"
import type { Movie } from "@/types"
import { formatRuntime } from "@/lib/utils/format"
import { countryLabel, genreLabel } from "@/lib/labels"
import { Button } from "@/components/ui/button"

interface MovieRevealProps {
  readonly movie: Movie
  readonly onAccept: () => void
  readonly onSkip: () => void
}

export function MovieReveal({ movie, onAccept, onSkip }: MovieRevealProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={movie.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="w-full max-w-lg mx-auto"
      >
        {/* Poster reveal */}
        <motion.div
          initial={{ scale: 0.8, filter: "blur(20px)", opacity: 0 }}
          animate={{ scale: 1, filter: "blur(0px)", opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative aspect-[2/3] max-h-[400px] mx-auto rounded-xl overflow-hidden shadow-2xl shadow-black/50 mb-6"
        >
          {movie.poster_url ? (
            <img
              src={movie.poster_url}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-[var(--card-bg)] flex items-center justify-center">
              <Clapperboard className="w-16 h-16 text-[var(--muted)]" />
            </div>
          )}

          {/* Gradient overlay at bottom */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
        </motion.div>

        {/* Title */}
        <motion.h2
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-2xl font-bold text-center text-[var(--foreground)]"
        >
          {movie.title}
        </motion.h2>

        {movie.original_title && movie.original_title !== movie.title && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="text-sm text-[var(--muted)] text-center mt-1 italic"
          >
            {movie.original_title}
          </motion.p>
        )}

        {/* Details */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-2 mt-3 text-sm text-[var(--muted)]"
        >
          <span>{movie.year}</span>
          <span className="text-[var(--card-border)]">·</span>
          <span>{countryLabel(movie.country[0])}</span>
          <span className="text-[var(--card-border)]">·</span>
          <span>{genreLabel(movie.genre[0])}</span>
          {movie.runtime && (
            <>
              <span className="text-[var(--card-border)]">·</span>
              <span>{formatRuntime(movie.runtime)}</span>
            </>
          )}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.4 }}
          className="text-sm text-[var(--muted)] text-center mt-1"
        >
          de <span className="text-[var(--foreground)]">{movie.director}</span>
        </motion.p>

        {movie.imdb_rating && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.3, type: "spring" }}
            className="flex items-center justify-center gap-1 mt-2"
          >
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            <span className="font-semibold text-[var(--foreground)]">
              {movie.imdb_rating}
            </span>
            <span className="text-xs text-[var(--muted)]">/10</span>
          </motion.div>
        )}

        {/* Action buttons */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.4 }}
          className="flex flex-col gap-3 mt-6"
        >
          <Link href={`/movie/${movie.id}`} onClick={onAccept}>
            <Button className="w-full">
              <Play className="w-4 h-4 mr-1.5 inline-block" />
              Je le regarde ce soir
            </Button>
          </Link>

          <div className="flex gap-3">
            <Link href={`/movie/${movie.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                Voir la fiche
              </Button>
            </Link>

            <Button variant="ghost" onClick={onSkip} className="flex-1">
              Un autre
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
