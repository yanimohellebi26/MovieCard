"use client"

import { useLanguage } from "@/lib/i18n/client"

const REPORT_URL = "https://github.com/yanimohellebi26/MovieCard/blob/main/docs/evaluation-textes-ia.md"

/** Tells the reader that the educational text on this page was written by a model. */
export function AiNotice() {
  const { t } = useLanguage()
  return (
    <p className="border-l-2 border-rule pl-3 text-sm text-muted">
      {t(
        "Texte généré par IA (Gemini) : il peut contenir des erreurs.",
        "Text written in French and translated by AI (Gemini): it can contain mistakes."
      )}{" "}
      <a href={REPORT_URL} target="_blank" rel="noreferrer" className="text-link">
        {t("Taux d'erreur mesuré", "Measured error rate (in French)")}
      </a>
    </p>
  )
}
