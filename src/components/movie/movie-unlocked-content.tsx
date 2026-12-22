"use client"

import { motion } from "framer-motion"
import { LockOpen } from "lucide-react"
import type { Movie } from "@/types"
import { Accordion } from "@/components/ui/accordion"
import { AiNotice } from "@/components/ui/ai-notice"

interface MovieUnlockedContentProps {
  readonly movie: Movie
}

export function MovieUnlockedContent({ movie }: MovieUnlockedContentProps) {
  const hasContent =
    (movie.anecdotes_post && movie.anecdotes_post.length > 0) || movie.analysis || (movie.influences && movie.influences.length > 0)

  if (!hasContent) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
          <LockOpen className="w-4 h-4 text-[var(--accent)]" />
        </div>
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Unlocked Content
        </h2>
      </div>

      <AiNotice />

      {/* Analysis */}
      {movie.analysis && (
        <section>
          <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">
            Post-viewing Analysis
          </h3>
          <p className="text-[var(--muted)] leading-relaxed whitespace-pre-line">
            {movie.analysis}
          </p>
        </section>
      )}

      {/* Post-viewing anecdotes (may contain spoilers) */}
      {movie.anecdotes_post && movie.anecdotes_post.length > 0 && (
        <section>
          <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">
            Trivia <span className="text-xs text-[var(--muted)]">(contains spoilers)</span>
          </h3>
          <Accordion
            items={movie.anecdotes_post.map((anecdote, i) => ({
              id: `post-${i}`,
              title: `Anecdote ${i + 1}`,
              content: (
                <p className="text-[var(--muted)] text-sm leading-relaxed">
                  {anecdote}
                </p>
              ),
            }))}
          />
        </section>
      )}

      {/* Influences */}
      {movie.influences && movie.influences.length > 0 && (
        <section>
          <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">
            Influences & Legacy
          </h3>
          <div className="flex flex-wrap gap-2">
            {movie.influences.map((inf) => (
              <span
                key={inf}
                className="px-3 py-1 text-sm rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--muted)]"
              >
                {inf}
              </span>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  )
}
