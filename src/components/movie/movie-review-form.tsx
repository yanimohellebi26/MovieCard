"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LobbyCard } from "@/components/cards/lobby-card"
import { Button, buttonClass } from "@/components/ui/button"
import { FIELD } from "@/components/ui/input"
import { Rating } from "@/components/ui/rating"
import { cn } from "@/lib/utils/cn"
import type { Card, Movie } from "@/types"

interface MovieReviewFormProps {
  readonly movie: Movie
  readonly number?: number
  readonly total?: number
  readonly initialRating?: number
  readonly initialComment?: string
}

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

export function MovieReviewForm({ movie, number, total, initialRating, initialComment }: MovieReviewFormProps) {
  const router = useRouter()
  const [rating, setRating] = useState(initialRating ?? 0)
  const [comment, setComment] = useState(initialComment ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [card, setCard] = useState<Card | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (rating === 0) {
      setError("Choisissez d'abord une note.")
      return
    }
    setLoading(true)
    setError(null)
    setSaved(false)

    try {
      const res = await post("/api/review", { movieId: movie.id, rating, comment: comment.trim() || undefined })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? "L'avis n'a pas pu être enregistré. Réessayez.")
        return
      }
      setSaved(true)
      // Anecdotes and analysis are written in the background.
      void post("/api/movies/enrich", { movieId: movie.id }).catch(() => {})

      // The review is saved whatever happens to the card.
      const printed = await post("/api/cards/generate", { movieId: movie.id })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
      if (printed?.created) setCard(printed.card as Card)
      else router.refresh()
    } catch {
      setError("La connexion a échoué. Réessayez.")
    } finally {
      setLoading(false)
    }
  }

  if (card) {
    return (
      <div>
        <p className="mb-5" role="status">Avis enregistré. Voici la carte du film.</p>
        <LobbyCard
          film={movie}
          seed={card.seed}
          rarity={card.rarity}
          number={number}
          total={total}
          serial={card.serial_number}
          developing
          large
        />
        <Link href="/collection" className={buttonClass("primary", "mt-6")}>Voir ma collection</Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <Rating value={rating} onChange={setRating} />
      <div>
        <label htmlFor="comment" className="mb-1.5 block text-sm font-semibold">
          Votre avis, si vous voulez en garder une trace
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={5}
          className={cn(FIELD, "resize-y leading-relaxed")}
        />
        <p className="mt-1 text-right text-sm text-muted">{comment.length} / 500</p>
      </div>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {saved && <p role="status" className="text-sm">Avis enregistré.</p>}
      <Button type="submit" loading={loading}>
        {loading ? "Enregistrement…" : initialRating ? "Mettre à jour mon avis" : "Enregistrer mon avis"}
      </Button>
    </form>
  )
}
