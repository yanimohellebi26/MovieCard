/**
 * Format a runtime in minutes to "Xh XXmin"
 */
export function formatRuntime(minutes: number): string {
  if (minutes <= 0) return ""
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h ${m.toString().padStart(2, "0")}min`
}

/**
 * Format a date to French locale string
 */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

/**
 * Format a number with French locale (space as thousand separator)
 */
export function formatNumber(n: number): string {
  return n.toLocaleString("fr-FR")
}

/**
 * Pluralize a French word (simple: add 's')
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  if (count <= 1) return singular
  return plural ?? `${singular}s`
}
