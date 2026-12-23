"use client"

import { motion } from "framer-motion"
import { Trophy, Film, Globe2, Clock, Clapperboard, Users, Route } from "lucide-react"
import type { CinephileScore } from "@/lib/score/calculator"

interface CinephileScoreProps {
  readonly score: CinephileScore
}

const SCORE_COMPONENTS: readonly {
  readonly key: keyof Pick<CinephileScore, "filmsWatchedScore" | "movementCoverage" | "countryDiversity" | "eraCoverage" | "directorDepth" | "journeyCompletion">
  readonly label: string
  readonly max: number
  readonly icon: typeof Film
}[] = [
  { key: "filmsWatchedScore", label: "Films vus", max: 30, icon: Film },
  { key: "movementCoverage", label: "Mouvements", max: 20, icon: Clapperboard },
  { key: "countryDiversity", label: "Pays", max: 15, icon: Globe2 },
  { key: "eraCoverage", label: "Époques", max: 15, icon: Clock },
  { key: "directorDepth", label: "Réalisateurs", max: 10, icon: Users },
  { key: "journeyCompletion", label: "Parcours", max: 10, icon: Route },
]

const LEVEL_COLORS: readonly string[] = [
  "var(--muted)",
  "var(--muted)",
  "#60a5fa",
  "#a78bfa",
  "#f59e0b",
  "#f97316",
  "#ef4444",
  "#ec4899",
]

export function CinephileScoreDisplay({ score }: CinephileScoreProps) {
  const circumference = 2 * Math.PI * 54
  const strokeDashoffset = circumference - (score.total / 100) * circumference
  const levelColor = LEVEL_COLORS[score.level - 1] ?? "var(--accent)"

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Radial progress */}
        <div className="relative shrink-0">
          <svg width="140" height="140" viewBox="0 0 140 140">
            {/* Background circle */}
            <circle
              cx="70"
              cy="70"
              r="54"
              fill="none"
              stroke="var(--card-border)"
              strokeWidth="8"
            />
            {/* Progress arc */}
            <motion.circle
              cx="70"
              cy="70"
              r="54"
              fill="none"
              stroke={levelColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              transform="rotate(-90 70 70)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-3xl font-bold"
              style={{ color: levelColor }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              {score.total}
            </motion.span>
            <span className="text-xs text-[var(--muted)]">/100</span>
          </div>
        </div>

        {/* Title and level */}
        <div className="text-center sm:text-left flex-1">
          <div className="flex items-center gap-2 justify-center sm:justify-start">
            <Trophy className="w-5 h-5" style={{ color: levelColor }} />
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              {score.titleFr}
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] mt-1">
            Niveau {score.level} / 8
          </p>

          {/* Next level hint */}
          {score.level < 8 && (
            <p className="text-xs text-[var(--muted)] mt-2">
              Encore {getNextThreshold(score.level) - score.total} points pour le prochain titre
            </p>
          )}
        </div>
      </div>

      {/* Component breakdown */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {SCORE_COMPONENTS.map(({ key, label, max, icon: Icon }) => {
          const value = score[key]
          const pct = max > 0 ? (value / max) * 100 : 0

          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5 text-[var(--muted)]" />
                <span className="text-xs text-[var(--muted)]">{label}</span>
                <span className="text-xs font-medium text-[var(--foreground)] ml-auto">
                  {value}/{max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--card-border)] overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: levelColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function getNextThreshold(currentLevel: number): number {
  const thresholds = [0, 11, 26, 41, 56, 71, 86, 96]
  return thresholds[currentLevel] ?? 100
}
