"use client"

import { motion } from "framer-motion"
import { Film, Clock, Globe2, Clapperboard, Users, Star, Layers, Trophy, Calendar } from "lucide-react"

interface MonthData {
  readonly name: string
  readonly count: number
}

interface RecapStats {
  readonly filmsWatched: number
  readonly totalHours: number
  readonly uniqueCountries: number
  readonly uniqueGenres: number
  readonly uniqueMovements: number
  readonly uniqueDecades: number
  readonly favoriteDirector: string
  readonly favoriteDirectorCount: number
  readonly bestFilm: string
  readonly bestRating: number
  readonly avgRating: number
  readonly totalCards: number
  readonly legendaryCards: number
  readonly cinephileScore: number
  readonly cinephileTitle: string
  readonly busiestMonth: string
  readonly busiestMonthCount: number
  readonly monthCounts: readonly MonthData[]
}

interface RecapClientProps {
  readonly year: number
  readonly stats: RecapStats
}

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
}

export function RecapClient({ year, stats }: RecapClientProps) {
  const maxMonthCount = Math.max(1, ...stats.monthCounts.map((m) => m.count))

  if (stats.filmsWatched === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-4">
          Mon annee cinema {year}
        </h1>
        <p className="text-[var(--muted)]">
          Vous n&apos;avez pas encore regarde de films cette annee. Commencez votre voyage cinematographique !
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-sm text-[var(--accent)] font-medium mb-2">RECAPITULATIF</p>
        <h1 className="text-4xl font-bold text-[var(--foreground)]">
          Mon annee cinema {year}
        </h1>
        <p className="text-[var(--muted)] mt-2">
          Votre parcours cinematographique en chiffres.
        </p>
      </motion.div>

      {/* Hero stats */}
      <motion.div
        className="grid grid-cols-2 gap-4"
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.2 }}
      >
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 text-center col-span-2">
          <Film className="w-8 h-8 text-[var(--accent)] mx-auto mb-2" />
          <p className="text-5xl font-bold text-[var(--foreground)]">{stats.filmsWatched}</p>
          <p className="text-sm text-[var(--muted)]">films regardes</p>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5 text-center">
          <Clock className="w-5 h-5 text-[var(--accent)] mx-auto mb-1" />
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.totalHours}h</p>
          <p className="text-xs text-[var(--muted)]">de cinema</p>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5 text-center">
          <Globe2 className="w-5 h-5 text-[var(--accent)] mx-auto mb-1" />
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.uniqueCountries}</p>
          <p className="text-xs text-[var(--muted)]">pays explores</p>
        </div>
      </motion.div>

      {/* Monthly activity chart */}
      <motion.div
        className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6"
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Activite mensuelle</h2>
        </div>
        <div className="flex items-end gap-1 h-32">
          {stats.monthCounts.map((month) => {
            const height = maxMonthCount > 0 ? (month.count / maxMonthCount) * 100 : 0
            return (
              <div key={month.name} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-[var(--muted)]">
                  {month.count > 0 ? month.count : ""}
                </span>
                <motion.div
                  className="w-full rounded-t-md bg-[var(--accent)]/70"
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(height, 2)}%` }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                />
                <span className="text-[9px] text-[var(--muted)]">{month.name.slice(0, 3)}</span>
              </div>
            )
          })}
        </div>
        {stats.busiestMonthCount > 0 && (
          <p className="text-xs text-[var(--muted)] mt-3 text-center">
            Mois le plus actif : <span className="text-[var(--foreground)] font-medium">{stats.busiestMonth}</span> ({stats.busiestMonthCount} films)
          </p>
        )}
      </motion.div>

      {/* Highlights grid */}
      <motion.div
        className="grid grid-cols-2 gap-4"
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.4 }}
      >
        {stats.favoriteDirector && (
          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5">
            <Users className="w-5 h-5 text-[var(--accent)] mb-2" />
            <p className="text-sm text-[var(--muted)]">Realisateur favori</p>
            <p className="text-lg font-bold text-[var(--foreground)]">{stats.favoriteDirector}</p>
            <p className="text-xs text-[var(--muted)]">{stats.favoriteDirectorCount} films vus</p>
          </div>
        )}

        {stats.bestFilm && (
          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5">
            <Star className="w-5 h-5 text-yellow-400 mb-2" />
            <p className="text-sm text-[var(--muted)]">Film prefere</p>
            <p className="text-lg font-bold text-[var(--foreground)] line-clamp-2">{stats.bestFilm}</p>
            <p className="text-xs text-[var(--muted)]">Note : {stats.bestRating}/10</p>
          </div>
        )}

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5">
          <Clapperboard className="w-5 h-5 text-[var(--accent)] mb-2" />
          <p className="text-sm text-[var(--muted)]">Mouvements decouverts</p>
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.uniqueMovements}</p>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5">
          <Star className="w-5 h-5 text-[var(--accent)] mb-2" />
          <p className="text-sm text-[var(--muted)]">Note moyenne</p>
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.avgRating.toFixed(1)}</p>
        </div>
      </motion.div>

      {/* Collection & Score */}
      <motion.div
        className="grid grid-cols-2 gap-4"
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.5 }}
      >
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5 text-center">
          <Layers className="w-6 h-6 text-[var(--accent)] mx-auto mb-2" />
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.totalCards}</p>
          <p className="text-xs text-[var(--muted)]">cartes collectionnees</p>
          {stats.legendaryCards > 0 && (
            <p className="text-xs text-yellow-400 mt-1">{stats.legendaryCards} legendaire{stats.legendaryCards > 1 ? "s" : ""}</p>
          )}
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5 text-center">
          <Trophy className="w-6 h-6 text-[var(--accent)] mx-auto mb-2" />
          <p className="text-3xl font-bold text-[var(--foreground)]">{stats.cinephileScore}</p>
          <p className="text-xs text-[var(--muted)]">score cinephile</p>
          <p className="text-xs text-[var(--accent)] mt-1">{stats.cinephileTitle}</p>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        className="text-center py-6"
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.6 }}
      >
        <p className="text-sm text-[var(--muted)]">
          Continue ton voyage cinematographique en {year + 1}.
        </p>
        <p className="text-xs text-[var(--muted)]/50 mt-2">
          MovieCard — On ne nait pas cinephile, on le devient.
        </p>
      </motion.div>
    </div>
  )
}
