import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { completeVertex, getVertexConfig, parseJsonAnswer } from "@/lib/ai/vertex"
import { isUuid, readObject, refuse } from "@/lib/api/input"
import { requestLanguage } from "@/lib/i18n/server"
import { consumeQuota } from "@/lib/quota"
import { getAccount } from "@/lib/supabase/account"
import { getMovieById } from "@/lib/supabase/queries/movies"
import type { Movie } from "@/types"

/** Each call that writes a film's anecdotes is paid for, and there is one film per call at most. */
const PER_ACCOUNT = { name: "enrich", limit: 10, windowSeconds: 24 * 60 * 60 }

interface EnrichmentResult {
  readonly anecdotes_post: string[]
  readonly analysis: string
  readonly influences: string[]
}

/** Writes the anecdotes of a film once, for everyone. Only a real account may ask for it. */
export async function POST(request: NextRequest) {
  const { t } = requestLanguage(request)
  const { supabase: serverSupabase, account } = await getAccount()
  if (!account) return refuse(403, t("Réservé aux comptes.", "For accounts only."))

  const movieId = (await readObject(request))?.movieId
  if (!isUuid(movieId)) return refuse(400, t("Il faut un film valide.", "A valid film is needed."))

  const movie = await getMovieById(serverSupabase, movieId)
  if (!movie) return refuse(404, t("Film introuvable.", "Film not found."))

  // Skip if already enriched
  if (movie.anecdotes_post && movie.anecdotes_post.length > 0) {
    return NextResponse.json({
      anecdotes_post: movie.anecdotes_post,
      analysis: movie.analysis,
      influences: movie.influences,
    })
  }

  const vertex = getVertexConfig()
  const geminiKey = process.env.GEMINI_API_KEY
  if (!vertex && !geminiKey) {
    return NextResponse.json(
      { error: "Aucun modèle n'est configuré" },
      { status: 503 }
    )
  }

  const quota = await consumeQuota(PER_ACCOUNT, account.id)
  if (!quota.allowed) {
    return refuse(429, t("Limite du jour atteinte.", "Daily limit reached."), { "Retry-After": String(quota.retryAfterSeconds) })
  }

  // Generate anecdotes via Gemini (Vertex AI first, AI Studio key otherwise)
  const enrichment = await generateEnrichment(vertex, geminiKey, movie)

  if (!enrichment) {
    return NextResponse.json(
      { error: "Les anecdotes n'ont pas pu être écrites" },
      { status: 502 }
    )
  }

  // Save to DB using service role key to bypass RLS
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!serviceRoleKey || !supabaseUrl) {
    return NextResponse.json(
      { error: "Configuration du service incomplète" },
      { status: 503 }
    )
  }

  const adminSupabase = createClient(supabaseUrl, serviceRoleKey)

  const { error: updateError } = await adminSupabase
    .from("movies")
    .update({
      anecdotes_post: enrichment.anecdotes_post,
      analysis: enrichment.analysis,
      influences: enrichment.influences,
    })
    .eq("id", movieId)

  if (updateError) {
    console.error("Failed to save enrichment:", updateError)
    return NextResponse.json(
      { error: "Les anecdotes n'ont pas pu être enregistrées" },
      { status: 500 }
    )
  }

  return NextResponse.json(enrichment)
}

async function generateEnrichment(
  vertex: ReturnType<typeof getVertexConfig>,
  apiKey: string | undefined,
  movie: Movie
): Promise<EnrichmentResult | null> {
  const prompt = `Tu es un cinéphile passionné. Pour le film suivant, génère du contenu en français qui serait parfait à sortir lors d'une soirée entre amis — des anecdotes surprenantes, drôles ou impressionnantes.

Film : "${movie.title}" (${movie.year})
Réalisateur : ${movie.director}
Genre : ${Array.isArray(movie.genre) ? (movie.genre as string[]).join(", ") : ""}
Pays : ${Array.isArray(movie.country) ? (movie.country as string[]).join(", ") : ""}
${movie.synopsis ? `Synopsis : ${(movie.synopsis as string).slice(0, 300)}` : ""}
${movie.main_cast ? `Acteurs principaux : ${Array.isArray(movie.main_cast) ? (movie.main_cast as string[]).slice(0, 5).join(", ") : ""}` : ""}

Réponds UNIQUEMENT en JSON valide avec cette structure exacte (pas de markdown, pas de backticks) :
{
  "anecdotes_post": ["anecdote 1", "anecdote 2", "anecdote 3", "anecdote 4", "anecdote 5"],
  "analysis": "Une analyse post-visionnage en 2-3 phrases : thèmes, mise en scène, ce qui rend ce film marquant.",
  "influences": ["Film ou mouvement influencé 1", "Film ou mouvement influencé 2", "Film ou mouvement influencé 3"]
}

Règles :
- 5 anecdotes de tournage, de production, sur les acteurs ou le contexte historique. Elles doivent être VRAIES, vérifiables, et surprenantes.
- Chaque anecdote fait 1-3 phrases max.
- L'analyse doit donner envie d'en discuter après le film.
- Les influences doivent être des films ou mouvements artistiques concrets.`

  try {
    const text = vertex
      ? await completeVertex(vertex, [{ role: "user", content: prompt }], {
          maxTokens: 2048,
          temperature: 0.7,
        })
      : await generateWithStudio(apiKey ?? "", prompt)
    if (!text) return null

    const parsed = parseJsonAnswer<EnrichmentResult>(text)

    // Validate the structure
    if (
      !Array.isArray(parsed.anecdotes_post) ||
      parsed.anecdotes_post.length === 0 ||
      typeof parsed.analysis !== "string"
    ) {
      console.error("Invalid enrichment structure:", parsed)
      return null
    }

    return {
      anecdotes_post: parsed.anecdotes_post.slice(0, 5),
      analysis: parsed.analysis,
      influences: Array.isArray(parsed.influences)
        ? parsed.influences.slice(0, 5)
        : [],
    }
  } catch (error) {
    console.error("Enrichment generation failed:", error)
    return null
  }
}

async function generateWithStudio(apiKey: string, prompt: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
          },
        }),
      }
    )

    if (!response.ok) {
      console.error("Gemini API error:", response.status, await response.text())
      return null
    }

    const data = await response.json()
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
    return typeof text === "string" ? text : null
  } catch (error) {
    console.error("Gemini (AI Studio) call failed:", error)
    return null
  }
}
