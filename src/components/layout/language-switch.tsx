"use client"

import { rememberLanguage, useLanguage } from "@/lib/i18n/client"
import type { Lang } from "@/lib/i18n"
import { cn } from "@/lib/utils/cn"

const LANGUAGES: readonly { readonly lang: Lang; readonly short: string; readonly name: string }[] = [
  { lang: "fr", short: "FR", name: "Français" },
  { lang: "en", short: "EN", name: "English" },
]

export function LanguageSwitch() {
  const { lang: current, t } = useLanguage()

  function choose(lang: Lang) {
    if (lang === current) return
    rememberLanguage(lang)
    // A full load: pages already visited are kept in memory in the other language.
    window.location.reload()
  }

  return (
    <div role="group" aria-label={t("Langue", "Language")} className="flex">
      {LANGUAGES.map(({ lang, short, name }) => (
        <button
          key={lang}
          type="button"
          lang={lang}
          aria-label={name}
          aria-pressed={lang === current}
          onClick={() => choose(lang)}
          className={cn(
            "h-11 min-w-9 cursor-pointer px-1.5 text-sm transition-colors",
            lang === current
              ? "font-semibold text-foreground underline decoration-2 underline-offset-[6px]"
              : "text-muted hover:text-foreground"
          )}
        >
          {short}
        </button>
      ))}
    </div>
  )
}
