"use client"

import { motion } from "framer-motion"
import { Flame } from "lucide-react"
import type { Streak } from "@/types"

interface StreakDisplayProps {
  readonly streak: Streak
  readonly mode?: "compact" | "full"
}

export function StreakDisplay({ streak, mode = "full" }: StreakDisplayProps) {
  const isActive = streak.current_weekly > 0

  if (mode === "compact") {
    return (
      <span className="flex items-center gap-1 text-sm">
        <span className={isActive ? "animate-pulse" : "opacity-50"}><Flame className="w-5 h-5 text-orange-400" /></span>
        <span className="font-semibold text-[var(--foreground)]">
          {streak.current_weekly}
        </span>
      </span>
    )
  }

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6">
      <div className="flex items-center gap-4">
        <motion.div
          animate={isActive ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center"
        >
          <Flame className="w-9 h-9 text-orange-400" />
        </motion.div>
        <div>
          <p className="text-2xl font-bold text-[var(--foreground)]">
            {streak.current_weekly}{" "}
            <span className="text-base font-normal text-[var(--muted)]">
              {streak.current_weekly === 1 ? "semaine de suite" : "semaines de suite"}
            </span>
          </p>
          <p className="text-sm text-[var(--muted)]">
            Record : {streak.best_weekly} {streak.best_weekly > 1 ? "semaines" : "semaine"}
          </p>
        </div>
      </div>

      {streak.current_monthly > 0 && (
        <div className="mt-4 pt-4 border-t border-[var(--card-border)]">
          <p className="text-sm text-[var(--muted)]">
            Série mensuelle :{" "}
            <span className="text-[var(--foreground)] font-medium">
              {streak.current_monthly} mois
            </span>
            <span className="text-[var(--muted)]">
              {" "}(record : {streak.best_monthly})
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
