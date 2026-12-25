import example from "@/data/example-collection.json"
import type { Rarity } from "@/types"
import type { Journal } from "./journal"

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * The example collection: thirty films over eighteen weeks. Its dates count back from
 * today, so that the weekly streak shown is always alive.
 */
export function exampleJournal(now: number = Date.now()): Journal {
  return example
    .map(({ filmId, rating, daysAgo, seed, rarity }, i) => {
      const at = new Date(now - daysAgo * DAY_MS).toISOString()
      return {
        filmId,
        status: "watched" as const,
        watchedAt: at,
        rating,
        comment: null,
        card: { seed, rarity: rarity as Rarity, serial: i + 1, createdAt: at },
      }
    })
    .reverse()
}
