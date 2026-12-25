import { translator, type Lang } from "@/lib/i18n"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"
import type { ChatContext } from "./chat"
import { parseQuestion } from "./search"

/** Why the model says nothing: it did not answer, or the day's answers are spent. */
export type SilenceReason = "no-answer" | "daily-limit"

/**
 * Answer built from the catalogue alone, when no model is configured, when it does not
 * answer, or once the daily ceiling is reached. The first line says so.
 */
export function fallbackAnswer(
  context: ChatContext,
  question: string,
  lang: Lang,
  reason: SilenceReason = "no-answer"
): string {
  const t = translator(lang)
  const notice =
    reason === "daily-limit"
      ? t(
          "CinéBot a donné toutes ses réponses du jour, il reprend demain. Voici ce que donne la recherche dans le catalogue, sans IA.",
          "CinéBot has given all its answers for today and will be back tomorrow. Here is what the catalog search finds, without AI."
        )
      : t(
          "Le modèle ne répond pas pour l'instant. Voici ce que donne la recherche dans le catalogue, sans IA.",
          "The model is not answering right now. Here is what the catalog search finds, without AI."
        )

  if (parseQuestion(question).aboutHistory && context.watchedMovieTitles.length > 0) {
    const last = context.watchedMovieTitles.slice(0, 5).map((title) => `- ${title}`).join("\n")
    return `${notice}\n\n${t("Vos derniers films vus :", "The last films you watched:")}\n${last}`
  }

  const films = context.relevantMovies.slice(0, 3)
  if (films.length === 0) {
    return `${notice}\n\n${t("Aucun film ne correspond. Essayez un titre, un nom, un genre ou un pays.", "No film matches. Try a title, a name, a genre or a country.")}`
  }

  const lines = films.map(
    (m) =>
      `- ${m.title} (${m.year}), ${t("de", "by")} ${m.director}. ${joinLabels(m.genre, genreLabel, lang)}, ${joinLabels(m.country, countryLabel, lang)}.`
  )
  return `${notice}\n\n${lines.join("\n")}`
}
