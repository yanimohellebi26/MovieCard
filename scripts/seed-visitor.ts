/**
 * Builds the SQL that fills the visitor (demo) account: watched films with ratings,
 * a few suggestions, one card per watched film, the streak and the badges those
 * films unlock. Card traits, streaks and badges come from the app's own code.
 *
 * Usage:
 *   1. Export candidate films as JSON (array of rows from `movies`, with
 *      id, title, year, director, genre, country, language, runtime, movement):
 *      the first 30 are marked watched, the next 6 suggested.
 *   2. npx tsx scripts/seed-visitor.ts films.json > visitor-seed.sql
 *   3. Run visitor-seed.sql in the SQL editor (or through the Supabase MCP).
 *
 * The demo user itself and its read-only policies are in supabase/migration-visitor.sql.
 */

import { readFileSync } from "node:fs"
import { generateCardTraits } from "../src/lib/card-engine/generator"
import { calculateStreak } from "../src/lib/streaks/calculator"
import { BADGES, type UserStats } from "../src/lib/achievements/definitions"
import { DEMO_USER_ID } from "../src/lib/demo"

interface FilmRow {
  readonly id: string
  readonly title: string
  readonly year: number
  readonly director: string
  readonly genre: readonly string[] | null
  readonly country: readonly string[] | null
  readonly language: string | null
  readonly runtime: number | null
  readonly movement: string | null
}

const WATCHED = 30
const SUGGESTED = 6
const DAY_MS = 24 * 60 * 60 * 1000

const sql = (value: string | number | null): string =>
  value === null ? "null" : typeof value === "number" ? String(value) : `'${value.replace(/'/g, "''")}'`

function hash(text: string): number {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

function main() {
  const file = process.argv[2]
  if (!file) {
    console.error("Usage: npx tsx scripts/seed-visitor.ts films.json > visitor-seed.sql")
    process.exit(1)
  }
  const films = JSON.parse(readFileSync(file, "utf8")) as FilmRow[]
  const watched = films.slice(0, WATCHED)
  const suggested = films.slice(WATCHED, WATCHED + SUGGESTED)

  // One or two films a week over the last 18 weeks, most recent first, so the
  // weekly streak is alive and the progress charts have a history.
  const now = Date.now()
  const watchedAt = watched.map((film, i) => {
    const week = Math.floor(i * 18 / watched.length)
    const day = hash(film.id) % 6
    return new Date(now - (week * 7 + day + 1) * DAY_MS - (hash(film.title) % 12) * 3600_000)
  })

  const lines: string[] = ["begin;"]
  lines.push(`delete from public.cards where user_id = '${DEMO_USER_ID}';`)
  lines.push(`delete from public.achievements where user_id = '${DEMO_USER_ID}';`)
  lines.push(`delete from public.user_movies where user_id = '${DEMO_USER_ID}';`)

  watched.forEach((film, i) => {
    const rating = 6 + (hash(film.id + "r") % 5)
    lines.push(
      `insert into public.user_movies (user_id, movie_id, status, rating, suggested_at, watched_at) values ('${DEMO_USER_ID}', '${film.id}', 'watched', ${rating}, ${sql(new Date(watchedAt[i].getTime() - 2 * DAY_MS).toISOString())}, ${sql(watchedAt[i].toISOString())});`
    )
  })
  suggested.forEach((film, i) => {
    lines.push(
      `insert into public.user_movies (user_id, movie_id, status, suggested_at) values ('${DEMO_USER_ID}', '${film.id}', 'suggested', ${sql(new Date(now - (i + 1) * DAY_MS).toISOString())});`
    )
  })

  // Cards: same generator as /api/cards/generate, serial numbers after the existing ones.
  const rarityCounts = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 }
  watched.forEach((film, i) => {
    const card = generateCardTraits(DEMO_USER_ID, film.id, watchedAt[i].getTime())
    rarityCounts[card.rarity] += 1
    const traits = {
      ...card.traits,
      palette: [card.palette.primary, card.palette.secondary, card.palette.tertiary, card.palette.accent],
    }
    lines.push(
      `insert into public.cards (user_id, movie_id, seed, serial_number, rarity, traits, created_at) select '${DEMO_USER_ID}', '${film.id}', ${card.seed}, coalesce(max(serial_number), 0) + 1, '${card.rarity}', ${sql(JSON.stringify(traits))}::jsonb, ${sql(watchedAt[i].toISOString())} from public.cards;`
    )
  })

  const streak = calculateStreak(watchedAt)
  lines.push(
    `insert into public.streaks (user_id, current_weekly, best_weekly, current_monthly, best_monthly, last_watched_at, updated_at) values ('${DEMO_USER_ID}', ${streak.currentWeekly}, ${streak.bestWeekly}, ${streak.currentMonthly}, ${streak.bestMonthly}, ${sql(watchedAt[0].toISOString())}, now()) on conflict (user_id) do update set current_weekly = excluded.current_weekly, best_weekly = excluded.best_weekly, current_monthly = excluded.current_monthly, best_monthly = excluded.best_monthly, last_watched_at = excluded.last_watched_at, updated_at = now();`
  )

  // Badges: same rules as checkAchievements, from the same statistics.
  const count = <K,>(values: readonly K[]) => {
    const map = new Map<K, number>()
    for (const v of values) map.set(v, (map.get(v) ?? 0) + 1)
    return map
  }
  const sortedTimes = watchedAt.map((d) => d.getTime()).sort((a, b) => a - b)
  let maxFilmsInWeek = 0
  sortedTimes.forEach((t, i) => {
    maxFilmsInWeek = Math.max(maxFilmsInWeek, sortedTimes.slice(i).filter((u) => u - t <= 7 * DAY_MS).length)
  })
  const stats: UserStats = {
    totalWatched: watched.length,
    uniqueCountries: new Set(watched.flatMap((f) => f.country ?? [])).size,
    uniqueGenres: new Set(watched.flatMap((f) => f.genre ?? [])).size,
    uniqueLanguages: new Set(watched.map((f) => f.language).filter(Boolean)).size,
    pre1970Count: watched.filter((f) => f.year < 1970).length,
    pre1930Count: watched.filter((f) => f.year < 1930).length,
    post2010Count: watched.filter((f) => f.year >= 2010).length,
    maxDirectorCount: Math.max(0, ...count(watched.map((f) => f.director)).values()),
    maxWeekendCount: 0,
    commentsCount: 0,
    bestWeekly: streak.bestWeekly,
    totalCards: watched.length,
    legendaryCards: rarityCounts.legendary,
    epicCards: rarityCounts.epic,
    rareCards: rarityCounts.rare,
    movementCounts: count(watched.map((f) => f.movement).filter((m): m is string => Boolean(m))),
    directorCounts: count(watched.map((f) => f.director)),
    decadeCounts: count(watched.map((f) => Math.floor(f.year / 10) * 10)),
    completedJourneys: 0,
    startedJourneys: 0,
    longestFilmRuntime: Math.max(0, ...watched.map((f) => f.runtime ?? 0)),
    totalRuntimeMinutes: watched.reduce((s, f) => s + (f.runtime ?? 0), 0),
    completedChallenges: 0,
    maxFilmsInWeek,
  }
  for (const badge of BADGES) {
    if (!badge.check(stats)) continue
    lines.push(
      `insert into public.achievements (user_id, badge_key, badge_name, description, unlocked_at) values ('${DEMO_USER_ID}', ${sql(badge.key)}, ${sql(badge.name)}, ${sql(badge.description)}, now()) on conflict (user_id, badge_key) do nothing;`
    )
  }

  lines.push("commit;")
  process.stdout.write(lines.join("\n") + "\n")
}

main()
