/** The interface exists in French and in English. Both texts stand side by side where they are used. */
export type Lang = "fr" | "en"

export const LANG_COOKIE = "lang"

export type Translate = <T>(fr: T, en: T) => T

export const translator = (lang: Lang): Translate => (fr, en) => (lang === "fr" ? fr : en)

export const isLang = (value: unknown): value is Lang => value === "fr" || value === "en"

/** Date and number formats of each language. */
export const LOCALES: Readonly<Record<Lang, string>> = { fr: "fr-FR", en: "en-US" }

/**
 * The language chosen on the site, otherwise the first of the browser's languages that the
 * site speaks, otherwise English.
 */
export function pickLang(chosen: string | undefined, acceptLanguage: string | null): Lang {
  if (isLang(chosen)) return chosen
  const preferred = (acceptLanguage ?? "")
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";")
      const q = params.map((p) => /^\s*q=([\d.]+)$/.exec(p)?.[1]).find(Boolean)
      return { lang: tag.slice(0, 2).toLowerCase(), q: q === undefined ? 1 : Number(q), i }
    })
    .filter(({ lang, q }) => isLang(lang) && q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i)
  return (preferred[0]?.lang as Lang | undefined) ?? "en"
}
