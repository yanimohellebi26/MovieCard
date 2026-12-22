import { Sparkles } from "lucide-react"

const REPORT_URL =
  "https://github.com/yanimohellebi26/MovieCard/blob/main/docs/evaluation-textes-ia.md"

/** Tells the reader that the educational text on this page was written by a model. */
export function AiNotice() {
  return (
    <p className="flex items-start gap-2 text-xs text-[var(--muted)]">
      <Sparkles aria-hidden="true" className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--accent)]" />
      <span>
        Texte généré par IA (Gemini) : il peut contenir des erreurs.{" "}
        <a
          href={REPORT_URL}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-[var(--accent)] transition-colors"
        >
          Taux d&apos;erreur mesuré
        </a>
      </span>
    </p>
  )
}
