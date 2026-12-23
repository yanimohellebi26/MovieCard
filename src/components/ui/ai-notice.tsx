const REPORT_URL = "https://github.com/yanimohellebi26/MovieCard/blob/main/docs/evaluation-textes-ia.md"

/** Tells the reader that the educational text on this page was written by a model. */
export function AiNotice() {
  return (
    <p className="border-l-2 border-rule pl-3 text-sm text-muted">
      Texte généré par IA (Gemini) : il peut contenir des erreurs.{" "}
      <a href={REPORT_URL} target="_blank" rel="noreferrer" className="text-link">
        Taux d&apos;erreur mesuré
      </a>
    </p>
  )
}
