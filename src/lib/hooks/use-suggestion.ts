"use client"

import { useState, useCallback, useRef } from "react"
import type { Movie } from "@/types"

interface SuggestionFilters {
  readonly genre?: string
  readonly country?: string
  readonly maxRuntime?: number
  readonly decade?: string
}

interface UseSuggestionReturn {
  readonly movie: Movie | null
  readonly isLoading: boolean
  readonly error: string | null
  readonly suggest: (filters?: SuggestionFilters) => Promise<void>
  readonly skip: () => Promise<void>
  readonly accept: () => Promise<void>
  readonly reset: () => void
}

export function useSuggestion(): UseSuggestionReturn {
  const [movie, setMovie] = useState<Movie | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const excludeIdsRef = useRef<string[]>([])
  const lastFiltersRef = useRef<SuggestionFilters | undefined>(undefined)

  const suggest = useCallback(async (filters?: SuggestionFilters) => {
    setIsLoading(true)
    setError(null)
    lastFiltersRef.current = filters

    try {
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filters,
          excludeIds: excludeIdsRef.current,
        }),
      })

      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = "/login?redirect=/"
          return
        }
        const data = await res.json()
        setError(data.error ?? "Le tirage a échoué. Réessayez.")
        setMovie(null)
        return
      }

      const { movie: suggested } = await res.json()
      setMovie(suggested)
    } catch {
      setError("La connexion a échoué. Réessayez.")
      setMovie(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const skip = useCallback(async () => {
    if (movie) {
      excludeIdsRef.current = [...excludeIdsRef.current, movie.id]
    }
    await suggest(lastFiltersRef.current)
  }, [movie, suggest])

  const accept = useCallback(async () => {
    if (!movie) return

    try {
      await fetch("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: movie.id,
          status: "watching",
        }),
      })
    } catch {
      // Silently fail — the movie page will handle state
    }
  }, [movie])

  const reset = useCallback(() => {
    setMovie(null)
    setError(null)
    excludeIdsRef.current = []
  }, [])

  return { movie, isLoading, error, suggest, skip, accept, reset }
}
