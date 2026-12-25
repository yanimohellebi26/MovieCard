import type { SupabaseClient } from "@supabase/supabase-js"
import type { Movie } from "@/types"
import filmEmbeddings from "@/data/film-embeddings.json"
import type { Lang } from "@/lib/i18n"
import { correctedFilm } from "@/lib/text-corrections"
import type { SeenFilm } from "./request"
import { buildFilmIndex, fuseRankings, parseQuestion, searchFilms, type FilmIndex } from "./search"
import { decodeVector, rankByVector, toUnitVector, type Vector } from "./vectors"

export interface ChatContext {
  readonly relevantMovies: readonly Movie[]
  readonly watchedMovieTitles: readonly string[]
  readonly favoriteMovies: readonly string[]
  readonly totalWatched: number
}

/** Question -> vector comparable with film-embeddings.json, or null to search by keywords only. */
export type EmbedQuestion = (text: string, dimensions: number) => Promise<readonly number[] | null>

const RESULTS = 5
const FALLBACK_RESULTS = 10
const FUSION_DEPTH = 50
const CATALOGUE_TTL_MS = 10 * 60 * 1000

let filmVectors: ReadonlyMap<string, Vector> | null = null
function getFilmVectors(): ReadonlyMap<string, Vector> {
  filmVectors ??= new Map(
    Object.entries(filmEmbeddings.films).map(([id, vector]) => [id, decodeVector(vector)])
  )
  return filmVectors
}

// The catalogue is public and changes rarely: one copy per server instance.
let catalogue: { readonly index: FilmIndex<Movie>; readonly loadedAt: number } | null = null
async function getCatalogue(supabase: SupabaseClient): Promise<FilmIndex<Movie>> {
  if (catalogue && Date.now() - catalogue.loadedAt < CATALOGUE_TTL_MS) return catalogue.index
  const { data } = await supabase.from("movies").select("*").order("id")
  const index = buildFilmIndex(((data ?? []) as Movie[]).map(correctedFilm))
  if (index.entries.length > 0) catalogue = { index, loadedAt: Date.now() }
  return index
}

/** Random sample without replacement (Fisher-Yates on a copy). */
function sample<T>(items: readonly T[], size: number): T[] {
  const pool = [...items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}

/**
 * Films to show the model for this question: keyword and filter search, fused with the
 * precomputed embeddings when the question could be embedded.
 * Measured on 50 annotated questions in docs/evaluation-recherche.md.
 */
export async function retrieveFilms(
  index: FilmIndex<Movie>,
  question: string,
  watched: readonly Movie[],
  embed?: EmbedQuestion
): Promise<Movie[]> {
  const parsed = parseQuestion(question)
  const watchedIds = new Set(watched.map((m) => m.id))
  const exclude = (m: Movie) => parsed.wantsRecommendation && watchedIds.has(m.id)
  const candidates = index.entries.map((e) => e.film).filter((m) => !exclude(m))

  const hasCriteria =
    parsed.silent ||
    [parsed.terms, parsed.countries, parsed.genres, parsed.decades, parsed.movements, parsed.languages]
      .some((list) => list.length > 0)

  // "Recommend a film for tonight", "Compare two films I've watched recently"
  if (!hasCriteria) {
    if (parsed.aboutHistory && watched.length > 0) return watched.slice(0, RESULTS)
    return sample(candidates, FALLBACK_RESULTS)
  }

  const lexical = searchFilms(index, question, { limit: FUSION_DEPTH, exclude }).map((r) => r.film)
  const vector = embed ? await embed(question, filmEmbeddings.dimensions) : null
  const results = vector
    ? fuseRankings(
        [lexical, rankByVector(candidates, getFilmVectors(), toUnitVector(vector), FUSION_DEPTH)],
        RESULTS
      )
    : lexical.slice(0, RESULTS)

  return results.length > 0 ? results : sample(candidates, FALLBACK_RESULTS)
}

/** Context for the answer: the films seen (most recent first) and a search in the catalogue. */
export async function buildChatContext(
  supabase: SupabaseClient,
  history: readonly SeenFilm[],
  userMessage: string,
  embed?: EmbedQuestion
): Promise<ChatContext> {
  const index = await getCatalogue(supabase)
  const byId = new Map(index.entries.map(({ film }) => [film.id, film]))
  const watched = history.flatMap((seen) => byId.get(seen.id) ?? [])

  return {
    relevantMovies: await retrieveFilms(index, userMessage, watched, embed),
    watchedMovieTitles: watched.map((m) => `${m.title} (${m.year}) - ${m.director}`),
    favoriteMovies: history
      .filter((seen) => (seen.rating ?? 0) >= 8)
      .flatMap((seen) => byId.get(seen.id) ?? [])
      .map((m) => `${m.title} (${m.year})`),
    totalWatched: watched.length,
  }
}

/** The buttons of a film's page, as src/app/movie/[id]/movie-stage.tsx names them. */
const BUTTONS: Readonly<Record<Lang, { readonly seen: string; readonly tonight: string }>> = {
  fr: { seen: "J'ai vu ce film", tonight: "Je le regarde ce soir" },
  en: { seen: "I've seen this film", tonight: "Watching it tonight" },
}

const LANGUAGE_NAMES: Readonly<Record<Lang, string>> = { fr: "French", en: "English" }

/** System prompt of the chatbot, with the films found and the person's history. */
export function buildSystemPrompt(context: ChatContext, lang: Lang): string {
  const movieDescriptions = context.relevantMovies
    .map(
      (m) =>
        `- "${m.title}" (${m.year}) by ${m.director} [${m.country.join(", ")}], ${m.genre.join(", ")}${m.synopsis ? `\n  Synopsis: ${m.synopsis.slice(0, 200)}...` : ""}${m.cultural_note ? `\n  Cultural note (in French): ${m.cultural_note.slice(0, 200)}...` : ""}`
    )
    .join("\n")

  const list = (titles: readonly string[]) => (titles.length > 0 ? titles.map((t) => `- ${t}`).join("\n") : "none")

  return `You are CinéBot, the cinema assistant of MovieCard, an application that draws a film for tonight and gives a collectible card for each film watched.

USER CONTEXT:
Films watched: ${context.totalWatched}
Recent history (most recent first):
${list(context.watchedMovieTitles.slice(0, 20))}
Favorite films (rating >= 8):
${list(context.favoriteMovies.slice(0, 20))}

REFERENCE FILMS (database):
${movieDescriptions}

INSTRUCTIONS:
- Reply in the language of the user's last message. If that is unclear (a title, a name, one word), reply in ${LANGUAGE_NAMES[lang]}, the language of their interface. In French, say "vous"
- The notes above mix French and English: never quote them, say things in the language of the reply
- Warm and precise, no flattery, no emoji, no Markdown (plain text; "- " for a list)
- If you reference a film from the database, mention its exact title
- You can recommend films from the database that the user hasn't watched yet
- If the user asks for recommendations, base them on their tastes (genres, countries, favorite directors)
- Be concise but informative, max 3-4 paragraphs per response
- Do not make up factual information about films
- The notes were written by a model and are sometimes wrong about prizes: do not bring up awards yourself; if asked, answer only what you are sure of and say it should be checked
- If you don't know a specific film, say so honestly
- You only write messages. You cannot open a page, mark a film as watched, add it to a collection, draw or give a card, save a rating or change anything on the site, and you cannot be asked to remember it for later. Never offer, promise or claim to do any of it
- Do not bring up these limits, the cards or the buttons when nobody asked: a recommendation or a comment about a film ends on the film
- Only when the user asks for one of these, say in one sentence that you cannot do it and where they can: on the film's page, "${BUTTONS[lang].seen}" gives its card and "${BUTTONS[lang].tonight}" keeps it for tonight. That page is found from the catalog`
}
