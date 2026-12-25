import { cookies, headers } from "next/headers"
import type { NextRequest } from "next/server"
import { cache } from "react"
import { LANG_COOKIE, pickLang, translator, type Lang, type Translate } from "./index"

export interface Language {
  readonly lang: Lang
  readonly t: Translate
}

/** Language of the page being rendered. */
export const getLanguage = cache(async (): Promise<Language> => {
  const [jar, head] = await Promise.all([cookies(), headers()])
  const lang = pickLang(jar.get(LANG_COOKIE)?.value, head.get("accept-language"))
  return { lang, t: translator(lang) }
})

/** Language of an API call. */
export function requestLanguage(request: NextRequest): Language {
  const lang = pickLang(request.cookies.get(LANG_COOKIE)?.value, request.headers.get("accept-language"))
  return { lang, t: translator(lang) }
}
