"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Play } from "lucide-react"
import { Button } from "@/components/ui/button"

interface WatchButtonProps {
  readonly movieId: string
  readonly currentStatus?: string
}

export function WatchButton({ movieId, currentStatus }: WatchButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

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
      router.refresh()
    } catch {
      // Silently fail
    } finally {
      setLoading(false)
    }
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
      I'm watching this tonight
    </Button>
  )
}
