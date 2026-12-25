"use client"

import { useLanguage } from "@/lib/i18n/client"
import { useIsKept } from "@/lib/journal/store"

/** Shown when the browser refuses to store anything (private window, blocked storage). */
export function NotKept() {
  const { t } = useLanguage()
  if (useIsKept()) return null
  return (
    <p role="alert" className="mb-4 text-sm text-error">
      {t(
        "Ce navigateur ne laisse rien enregistrer : ce que vous faites ici disparaîtra en fermant la page.",
        "This browser does not let the site keep anything: what you do here will be gone when you close the page."
      )}
    </p>
  )
}
