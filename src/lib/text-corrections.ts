import corrections from "@/data/text-corrections.json"

/** A wrong passage of an AI-written film text, and what replaces it. */
export interface TextCorrection {
  readonly film: string
  readonly field: string
  readonly from: string
  readonly to: string
}

const BY_FILM = Map.groupBy(corrections as readonly TextCorrection[], ({ film }) => film)

/** Replaces a passage in every text of a value: a string, or the lists and objects that hold some. */
function replaceIn(value: unknown, from: string, to: string): unknown {
  if (typeof value === "string") return value.replaceAll(from, () => to)
  if (Array.isArray(value)) return value.map((item) => replaceIn(item, from, to))
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceIn(item, from, to)]))
  }
  return value
}

/**
 * The film with the errors found in its texts corrected. The database still holds the
 * original texts: once supabase/corrections-*.sql is applied, this changes nothing.
 */
export function correctedFilm<T extends { readonly id: string }>(film: T): T {
  const known = BY_FILM.get(film.id)
  if (!known) return film
  const row: Record<string, unknown> = { ...film }
  for (const { field, from, to } of known) {
    if (field in row) row[field] = replaceIn(row[field], from, to)
  }
  return row as T
}

/** Reads the `update … replace(…) … where id = '…'` statements of a corrections file. */
export function parseCorrections(sql: string): TextCorrection[] {
  const literal = "'((?:[^']|'')*)'"
  const statement = new RegExp(
    `set (\\w+) = replace\\(\\w+(?:::text)?, ${literal}, ${literal}\\)(?:::jsonb)?\\s+where id = '([0-9a-f-]{36})'`,
    "g"
  )
  const text = (quoted: string) => quoted.replaceAll("''", "'")
  return [...sql.matchAll(statement)].map(([, field, from, to, film]) => ({ film, field, from: text(from), to: text(to) }))
}
