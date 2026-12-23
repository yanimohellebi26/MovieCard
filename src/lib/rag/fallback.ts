import type { ChatContext } from "./chat"
import { parseQuestion } from "./search"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"

/**
 * Answer built from the catalogue alone, when no model is configured, when it does not
 * answer, or once the daily quota is spent. The first line says so.
 */
export function fallbackAnswer(context: ChatContext, question: string): string {
  const notice = "Le modèle ne répond pas pour l'instant. Voici ce que donne la recherche dans le catalogue, sans IA."
  const parsed = parseQuestion(question)

  if (parsed.aboutHistory && context.watchedMovieTitles.length > 0) {
    return `${notice}\n\nVos derniers films vus :\n${context.watchedMovieTitles.slice(0, 5).map((t) => `- ${t}`).join("\n")}`
  }

  const films = context.relevantMovies.slice(0, 3)
  if (films.length === 0) {
    return `${notice}\n\nAucun film ne correspond. Essayez un titre, un nom, un genre ou un pays.`
  }

  const lines = films.map(
    (m) => `- ${m.title} (${m.year}), de ${m.director}. ${joinLabels(m.genre, genreLabel)}, ${joinLabels(m.country, countryLabel)}.`
  )
  return `${notice}\n\n${lines.join("\n")}`
}
