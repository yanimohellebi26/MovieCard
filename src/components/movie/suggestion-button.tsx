"use client"

import { useRef, useState, useCallback } from "react"
import { motion } from "framer-motion"

interface SuggestionButtonProps {
  readonly onClick: () => void
  readonly isLoading: boolean
}

export function SuggestionButton({ onClick, isLoading }: SuggestionButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [magnetOffset, setMagnetOffset] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!buttonRef.current || isLoading) return
    const rect = buttonRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const deltaX = (e.clientX - centerX) * 0.15
    const deltaY = (e.clientY - centerY) * 0.15
    setMagnetOffset({ x: deltaX, y: deltaY })
  }, [isLoading])

  const handleMouseLeave = useCallback(() => {
    setMagnetOffset({ x: 0, y: 0 })
    setIsHovered(false)
  }, [])

  return (
    <div className="relative w-full max-w-sm mx-auto">
      {/* Card-flip teaser behind button */}
      <motion.div
        className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none"
        animate={isHovered && !isLoading ? {
          rotateY: [0, 180, 360],
          scale: [0.7, 0.85, 0.7],
          opacity: [0, 0.6, 0],
        } : {
          rotateY: 0,
          scale: 0.7,
          opacity: 0,
        }}
        transition={{
          duration: 2.5,
          repeat: isHovered ? Infinity : 0,
          ease: "easeInOut",
        }}
        style={{ perspective: 600 }}
      >
        <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/5 border border-[var(--accent)]/20 card-holo-shimmer" />
      </motion.div>

      {/* Glow effect under button */}
      <motion.div
        className="absolute inset-0 -z-10 rounded-xl blur-xl"
        animate={{
          opacity: isHovered && !isLoading ? 0.15 : 0,
          scale: isHovered ? 1.1 : 1,
        }}
        transition={{ duration: 0.3 }}
        style={{
          background: `radial-gradient(ellipse at ${50 + magnetOffset.x}% ${50 + magnetOffset.y * 2}%, var(--accent), transparent 70%)`,
        }}
      />

      <motion.button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        disabled={isLoading}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        animate={{
          x: magnetOffset.x,
          y: magnetOffset.y,
        }}
        transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
        whileTap={{ scale: 0.98 }}
        className="
          relative w-full block
          px-6 py-4 rounded-xl
          bg-[var(--card-bg)] border border-[var(--accent)]/40
          text-[var(--foreground)] font-medium text-base
          hover:border-[var(--accent)] hover:bg-[var(--accent)]/5
          transition-colors duration-300
          disabled:opacity-50 disabled:cursor-not-allowed
          group
        "
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-3">
            <motion.span
              className="inline-block w-4 h-4 border-2 border-[var(--accent)]/30 border-t-[var(--accent)] rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            />
            <span className="text-[var(--muted)]">Tirage en cours…</span>
          </span>
        ) : (
          <span className="flex items-center justify-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] group-hover:bg-[var(--accent)]/20 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </span>
            <span>Tirer un film au sort</span>
            <svg className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </span>
        )}
      </motion.button>
    </div>
  )
}
