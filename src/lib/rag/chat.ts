import type { SupabaseClient } from "@supabase/supabase-js"
import type { Movie } from "@/types"

interface ChatContext {
  readonly relevantMovies: readonly Movie[]
  readonly watchedMovieTitles: readonly string[]
  readonly favoriteMovies: readonly string[]
  readonly totalWatched: number
}

/**
 * Build context for the chatbot from the user's history and a keyword search.
 * Uses text matching against movie titles, directors, genres, and synopsis
 * as a lightweight alternative to vector embeddings.
 */
export async function buildChatContext(
  supabase: SupabaseClient,
  userId: string,
  userMessage: string
): Promise<ChatContext> {
  // Get user's watched movies with details
  const { data: userMovies } = await supabase
    .from("user_movies")
    .select("movie_id, rating")
    .eq("user_id", userId)
    .eq("status", "watched")

  const watchedIds = (userMovies ?? []).map((um) => um.movie_id)
  const ratingMap = new Map(
    (userMovies ?? []).map((um) => [um.movie_id, um.rating as number | null])
  )

  // Fetch all movies the user has watched
  let watchedMovies: Movie[] = []
  if (watchedIds.length > 0) {
    const { data } = await supabase
      .from("movies")
      .select("*")
      .in("id", watchedIds)
    watchedMovies = (data ?? []) as Movie[]
  }

  const watchedMovieTitles = watchedMovies.map(
    (m) => `${m.title} (${m.year}) - ${m.director}`
  )

  const favoriteMovies = watchedMovies
    .filter((m) => (ratingMap.get(m.id) ?? 0) >= 8)
    .map((m) => `${m.title} (${m.year})`)

  // Keyword search: extract potential search terms from the message
  const searchTerms = extractSearchTerms(userMessage)

  // Search relevant movies from the full catalog
  let relevantMovies: Movie[] = []
  if (searchTerms.length > 0) {
    const searchQuery = searchTerms.join(" | ")
    const { data } = await supabase
      .from("movies")
      .select("*")
      .or(
        `title.ilike.%${searchTerms[0]}%,director.ilike.%${searchTerms[0]}%,synopsis.ilike.%${searchTerms[0]}%`
      )
      .limit(5)
    relevantMovies = (data ?? []) as Movie[]
  }

  // If no keyword match, grab a random selection for general questions
  if (relevantMovies.length === 0) {
    const { data } = await supabase
      .from("movies")
      .select("*")
      .limit(10)
    relevantMovies = (data ?? []) as Movie[]
  }

  return {
    relevantMovies,
    watchedMovieTitles,
    favoriteMovies,
    totalWatched: watchedIds.length,
  }
}

/**
 * Build the system prompt for the chatbot with RAG context injected.
 */
export function buildSystemPrompt(context: ChatContext): string {
  const movieDescriptions = context.relevantMovies
    .map(
      (m) =>
        `- "${m.title}" (${m.year}) by ${m.director} [${m.country.join(", ")}] — ${m.genre.join(", ")}${m.synopsis ? `\n  Synopsis: ${m.synopsis.slice(0, 200)}...` : ""}${m.cultural_note ? `\n  Cultural note: ${m.cultural_note.slice(0, 200)}...` : ""}`
    )
    .join("\n")

  const watchedList =
    context.watchedMovieTitles.length > 0
      ? context.watchedMovieTitles.slice(0, 20).join("\n- ")
      : "No films watched yet"

  const favorites =
    context.favoriteMovies.length > 0
      ? context.favoriteMovies.join(", ")
      : "No favorites yet"

  return `You are CineBot, a passionate and knowledgeable cinema assistant. You are part of the MovieCard application, a cinema discovery app with collectible cards.

USER CONTEXT:
- Films watched: ${context.totalWatched}
- Recent history:
- ${watchedList}
- Favorite films (rating >= 8): ${favorites}

REFERENCE FILMS (database):
${movieDescriptions}

INSTRUCTIONS:
- Reply in English, in an engaging and cinematic manner
- Be passionate but not condescending
- If you reference a film from the database, mention its exact title
- You can recommend films from the database that the user hasn't watched yet
- If the user asks for recommendations, base them on their tastes (genres, countries, favorite directors)
- Be concise but informative, max 3-4 paragraphs per response
- Do not make up factual information about films
- If you don't know a specific film, say so honestly`
}

/**
 * Extract meaningful search terms from a user message.
 */
function extractSearchTerms(message: string): string[] {
  // Remove common English stop words and short words
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to",
    "for", "of", "with", "by", "from", "is", "are", "was", "were",
    "be", "been", "being", "have", "has", "had", "do", "does", "did",
    "will", "would", "could", "should", "may", "might", "can",
    "i", "me", "my", "you", "your", "he", "she", "it", "we", "they",
    "this", "that", "these", "those", "what", "which", "who", "how",
    "not", "no", "more", "most", "very", "just", "about",
    "film", "films", "movie", "movies", "watch", "watched", "seen",
    "tell", "recommend", "know", "think", "like",
  ])

  const words = message
    .toLowerCase()
    .replace(/[^\w\s'-]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))

  return words.slice(0, 3)
}
