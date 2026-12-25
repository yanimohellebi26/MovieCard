import { LOCALES, type Lang } from "@/lib/i18n"

/** 112 → "1 h 52" in French, "1h 52m" in English. */
export function formatRuntime(minutes: number, lang: Lang): string {
  if (minutes <= 0) return ""
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (lang === "en") return [h > 0 && `${h}h`, m > 0 && `${m}m`].filter(Boolean).join(" ")
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m.toString().padStart(2, "0")}`
}

/** "25 décembre 2026", "December 25, 2026" */
export function formatDate(date: Date | string, lang: Lang): string {
  return new Date(date).toLocaleDateString(LOCALES[lang], { day: "numeric", month: "long", year: "numeric" })
}

/** One decimal: "7,5" in French, "7.5" in English. */
export function formatMark(mark: number, lang: Lang): string {
  return mark.toLocaleString(LOCALES[lang], { maximumFractionDigits: 1 })
}
