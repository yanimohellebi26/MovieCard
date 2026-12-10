"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Play, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CardReveal } from "@/components/cards/card-reveal"
import type { Card, Movie } from "@/types"
import type { CardPalette } from "@/lib/card-engine/palettes"

interface WatchButtonProps {
  readonly movieId: string
  readonly movie: Movie
  readonly currentStatus?: string
}

export function WatchButton({ movieId, movie, currentStatus }: WatchButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [generatedCard, setGeneratedCard] = useState<{
    card: Card
    palette: CardPalette
  } | null>(null)

  async function handleWatch() {
    setLoading(true)
    try {
      await fetch("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, status: "watching" }),
      })
      router.refresh()
    } catch {
      // Silently fail
    } finally {
      setLoading(false)
    }
  }

  async function handleWatched() {
    setLoading(true)
    try {
      await fetch("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, status: "watched" }),
      })

      // Trigger enrichment in background (anecdotes, analysis, influences)
      fetch("/api/movies/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      }).catch(() => {})

      // Generate card after marking as watched
      let cardGenerated = false
      try {
        const cardRes = await fetch("/api/cards/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ movieId }),
        })

        if (cardRes.ok) {
          const cardData = await cardRes.json()
          if (cardData.palette) {
            setGeneratedCard({
              card: cardData.card as Card,
              palette: cardData.palette as CardPalette,
            })
            cardGenerated = true
          }
        }
      } catch {
        // Card generation failure shouldn't block the flow
      }

      // Only refresh if no card reveal to show — refresh unmounts this component
      if (!cardGenerated) {
        router.refresh()
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false)
    }
  }

  if (generatedCard) {
    return (
      <div className="space-y-6">
        <CardReveal
          card={generatedCard.card}
          movie={movie}
          palette={generatedCard.palette}
          userRating={0}
        />
        <Link
          href={`/movie/${movieId}/review`}
          className="flex items-center justify-center gap-2 text-sm text-[var(--accent)] hover:underline"
        >
          Leave a review
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  if (currentStatus === "watching") {
    return (
      <Button onClick={handleWatched} loading={loading}>
        I watched it — Leave a review
      </Button>
    )
  }

  return (
    <Button onClick={handleWatch} loading={loading}>
      <Play className="w-4 h-4 mr-1.5 inline-block" />
      I&apos;m watching this tonight
    </Button>
  )
}
