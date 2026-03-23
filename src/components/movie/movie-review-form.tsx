"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { RatingStars } from "@/components/ui/rating-stars"
import { Button } from "@/components/ui/button"

interface MovieReviewFormProps {
  readonly movieId: string
  readonly initialRating?: number
  readonly initialComment?: string
}

export function MovieReviewForm({
  movieId,
  initialRating,
  initialComment,
}: MovieReviewFormProps) {
  const router = useRouter()
  const [rating, setRating] = useState(initialRating ?? 0)
  const [comment, setComment] = useState(initialComment ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (rating === 0) {
      setError("Please rate the film")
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
        setError(data.error ?? "Error saving review")
        return
      }

      setSuccess(true)
      router.refresh()
    } catch {
      setError("Connection error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-3">
          Your rating
        </label>
        <RatingStars value={rating} onChange={setRating} size="lg" />
      </div>

      <div>
        <label
          htmlFor="comment"
          className="block text-sm font-medium text-[var(--foreground)] mb-2"
        >
          Your review{" "}
          <span className="text-[var(--muted)] font-normal">(optional)</span>
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="What did you think of this film?"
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

      {success && (
        <p className="text-sm text-green-400 bg-green-950/30 px-3 py-2 rounded-lg">
          Review saved!
        </p>
      )}

      <Button type="submit" loading={loading} className="w-full">
        {initialRating ? "Update my review" : "Save my review"}
      </Button>
    </form>
  )
}
