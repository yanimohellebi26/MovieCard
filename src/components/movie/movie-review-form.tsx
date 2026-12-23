"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { RatingStars } from "@/components/ui/rating-stars"
import { Button } from "@/components/ui/button"
import { CardReveal } from "@/components/cards/card-reveal"
import type { Card, Movie } from "@/types"
import type { CardPalette } from "@/lib/card-engine/palettes"

interface MovieReviewFormProps {
  readonly movieId: string
  readonly movie: Movie
  readonly initialRating?: number
  readonly initialComment?: string
}

export function MovieReviewForm({
  movieId,
  movie,
  initialRating,
  initialComment,
}: MovieReviewFormProps) {
  const router = useRouter()
  const [rating, setRating] = useState(initialRating ?? 0)
  const [comment, setComment] = useState(initialComment ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [generatedCard, setGeneratedCard] = useState<{
    card: Card
    palette: CardPalette
  } | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (rating === 0) {
      setError("Donnez une note au film")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId,
          rating,
          comment: comment.trim() || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? "L'avis n'a pas pu être enregistré")
        return
      }

      setSuccess(true)

      // Trigger enrichment in background (anecdotes, analysis, influences)
      fetch("/api/movies/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      }).catch(() => {})

      // Generate card after successful review
      let cardGenerated = false
      try {
        const cardRes = await fetch("/api/cards/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ movieId }),
        })

        if (cardRes.ok) {
          const cardData = await cardRes.json()
          // Only show reveal for newly generated cards (palette is present)
          if (cardData.palette) {
            setGeneratedCard({
              card: cardData.card as Card,
              palette: cardData.palette as CardPalette,
            })
            cardGenerated = true
          }
        }
      } catch {
        // Card generation failure shouldn't block the review success
      }

      // Only refresh if no card reveal — let the user see the animation first
      if (!cardGenerated) {
        router.refresh()
      }
    } catch {
      setError("La connexion a échoué. Réessayez.")
    } finally {
      setLoading(false)
    }
  }

  if (generatedCard) {
    return (
      <div className="space-y-6">
        <p className="text-sm text-green-400 bg-green-950/30 px-3 py-2 rounded-lg text-center">
          Avis enregistré. Voici votre nouvelle carte :
        </p>
        <CardReveal
          card={generatedCard.card}
          movie={movie}
          palette={generatedCard.palette}
          userRating={rating}
        />
        <Link
          href="/collection"
          className="flex items-center justify-center gap-2 text-sm text-[var(--accent)] hover:underline"
        >
          Voir ma collection
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-3">
          Votre note
        </label>
        <RatingStars value={rating} onChange={setRating} size="lg" />
      </div>

      <div>
        <label
          htmlFor="comment"
          className="block text-sm font-medium text-[var(--foreground)] mb-2"
        >
          Votre avis{" "}
          <span className="text-[var(--muted)] font-normal">(facultatif)</span>
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="Ce que vous avez pensé du film"
          className="w-full px-4 py-3 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none"
        />
        <p className="text-xs text-[var(--muted)] mt-1 text-right">
          {comment.length}/500
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/30 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      {success && !generatedCard && (
        <p className="text-sm text-green-400 bg-green-950/30 px-3 py-2 rounded-lg">
          Avis enregistré.
        </p>
      )}

      <Button type="submit" loading={loading} className="w-full">
        {initialRating ? "Mettre à jour mon avis" : "Enregistrer mon avis"}
      </Button>
    </form>
  )
}
