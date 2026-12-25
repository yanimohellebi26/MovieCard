"use client"

import type { ReactNode } from "react"
import { AuthProvider } from "@/lib/hooks/use-auth"
import type { Lang } from "@/lib/i18n"
import { LanguageProvider } from "@/lib/i18n/client"

export function Providers({ lang, children }: { readonly lang: Lang; readonly children: ReactNode }) {
  return (
    <LanguageProvider lang={lang}>
      <AuthProvider>{children}</AuthProvider>
    </LanguageProvider>
  )
}
