"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LobbyCard } from "@/components/cards/lobby-card"
import { NotKept } from "@/components/journal/not-kept"
import { Button, buttonClass } from "@/components/ui/button"
import { FIELD } from "@/components/ui/input"
import { Rating } from "@/components/ui/rating"
import { Skeleton } from "@/components/ui/skeleton"
import { useLanguage } from "@/lib/i18n/client"
import { findEntry, MAX_COMMENT, reviewFilm, type JournalCard, type JournalEntry } from "@/lib/journal/journal"
import { updateJournal, useJournal } from "@/lib/journal/store"
import { cn } from "@/lib/utils/cn"
import type { Card, Movie } from "@/types"

type Review = Pick<JournalEntry, "rating" | "comment">

interface MovieReviewFormProps {
  readonly movie: Movie
  readonly number?: number
  readonly total?: number
  /** Undefined without an account: the review is then kept in this browser. */
  readonly accountReview?: Review | null
}

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

/** Waits for this browser's journal, which the server does not know. */
export function MovieReviewForm(props: MovieReviewFormProps) {
  const journal = useJournal()
  const signedIn = props.accountReview !== undefined
  if (!signedIn && !journal) return <Skeleton className="h-96" />
  const initial = signedIn ? props.accountReview : findEntry(journal ?? [], props.movie.id)
  return <ReviewForm {...props} signedIn={signedIn} initial={initial ?? null} />
}

interface ReviewFormProps extends MovieReviewFormProps {
  readonly signedIn: boolean
  readonly initial: Review | null
}

function ReviewForm({ movie, number, total, signedIn, initial }: ReviewFormProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [comment, setComment] = useState(initial?.comment ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [card, setCard] = useState<JournalCard | null>(null)

  function saveHere() {
    const had = Boolean(findEntry(updateJournal((j) => j), movie.id)?.card)
    const entry = findEntry(updateJournal((j) => reviewFilm(j, movie.id, rating, comment)), movie.id)
    setSaved(true)
    if (!had && entry?.card) setCard(entry.card)
  }

  async function saveToAccount() {
    setLoading(true)
    try {
      const res = await post("/api/review", { movieId: movie.id, rating, comment: comment.trim() || undefined })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? t("L'avis n'a pas pu être enregistré. Réessayez.", "The review could not be saved. Try again."))
        return
      }
      setSaved(true)
      // Anecdotes and analysis are written in the background.
      void post("/api/movies/enrich", { movieId: movie.id }).catch(() => {})

      // The review is saved whatever happens to the card.
      const printed = await post("/api/cards/generate", { movieId: movie.id })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
      if (printed?.created) {
        const won = printed.card as Card
        setCard({ seed: won.seed, rarity: won.rarity, serial: won.serial_number, createdAt: won.created_at })
      } else router.refresh()
    } catch {
      setError(t("La connexion a échoué. Réessayez.", "The connection failed. Try again."))
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    if (rating === 0) {
      setError(t("Choisissez d'abord une note.", "Choose a rating first."))
      return
    }
    setError(null)
    if (signedIn) void saveToAccount()
    else saveHere()
  }

  if (card) {
    return (
      <div>
        <p className="mb-5" role="status">
          {t("Avis enregistré. Voici la carte du film.", "Review saved. Here is the film's card.")}
        </p>
        <LobbyCard
          film={movie}
          seed={card.seed}
          rarity={card.rarity}
          number={number}
          total={total}
          serial={card.serial}
          developing
          large
        />
        <Link href="/collection" className={buttonClass("primary", "mt-6")}>
          {t("Voir ma collection", "See my collection")}
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {!signedIn && <NotKept />}
      <Rating value={rating} onChange={setRating} />
      <div>
        <label htmlFor="comment" className="mb-1.5 block text-sm font-semibold">
          {t("Votre avis, si vous voulez en garder une trace", "Your review, if you want to keep one")}
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={MAX_COMMENT}
          rows={5}
          className={cn(FIELD, "resize-y leading-relaxed")}
        />
        <p className="mt-1 text-right text-sm text-muted">{comment.length} / {MAX_COMMENT}</p>
      </div>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {saved && <p role="status" className="text-sm">{t("Avis enregistré.", "Review saved.")}</p>}
      <Button type="submit" loading={loading}>
        {loading
          ? t("Enregistrement…", "Saving…")
          : initial?.rating
            ? t("Mettre à jour mon avis", "Update my review")
            : t("Enregistrer mon avis", "Save my review")}
      </Button>
    </form>
  )
}
