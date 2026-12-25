"use client"

import { createContext, useContext, type ReactNode } from "react"
import { LANG_COOKIE, translator, type Lang, type Translate } from "./index"

const LanguageContext = createContext<Lang>("en")

export function LanguageProvider({ lang, children }: { readonly lang: Lang; readonly children: ReactNode }) {
  return <LanguageContext value={lang}>{children}</LanguageContext>
}

export function useLanguage(): { readonly lang: Lang; readonly t: Translate } {
  const lang = useContext(LanguageContext)
  return { lang, t: translator(lang) }
}

/** Keeps the choice for a year, on this device only. */
export function rememberLanguage(lang: Lang): void {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`
}
