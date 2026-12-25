"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { CatalogueFilm } from "@/lib/catalogue"
import { useLanguage } from "@/lib/i18n/client"
import { watchedEntries } from "@/lib/journal/journal"
import { useJournal } from "@/lib/journal/store"
import { NextDraw, preloadImages, type Draw } from "@/lib/next-draw"
import { tmdbImage } from "@/lib/tmdb/image"
import type { DrawFilters } from "@/lib/tonight"

/** Time for the letters to fall (marquee-drop in globals.css) before the next title goes up. */
const CLEARING_MS = 450
/** The first film is drawn ahead once the page has settled. */
const AHEAD_MS = 1200

async function requestFilm(filters: DrawFilters, excludeIds: readonly string[]): Promise<Draw> {
  const res = await fetch("/api/suggest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filters, excludeIds }),
  })
  const body = await res.json()
  if (!res.ok) return { film: null, error: typeof body.error === "string" ? body.error : null }
  const film = body.movie as CatalogueFilm
  // The same two pictures, in the same sizes, as the large lobby card.
  await preloadImages([
    film.poster_url && tmdbImage(film.poster_url, "w500"),
    film.backdrop_url && tmdbImage(film.backdrop_url, "w1280"),
  ])
  return { film, error: null }
}

/**
 * The film on the marquee, starting with the film of the evening, and how to draw another.
 * The next film and its pictures are fetched ahead, and the letters only fall once it is there.
 */
export function useSuggestion(first: CatalogueFilm | null, filters: DrawFilters) {
  const [film, setFilm] = useState(first)
  const [drawn, setDrawn] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refused, setRefused] = useState<readonly string[]>(first ? [first.id] : [])
  const journal = useJournal()
  const { t } = useLanguage()
  // Films seen in this browser are not drawn again; an account's are known to the server.
  const excluded = useMemo(
    () => [...new Set([...watchedEntries(journal ?? []).map((e) => e.filmId), ...refused])],
    [journal, refused]
  )
  const [next] = useState(() => new NextDraw(requestFilm))
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (!first) return
    const timer = setTimeout(() => next.prepare(filters, excluded), AHEAD_MS)
    return () => clearTimeout(timer)
  }, [first, next, filters, excluded])

  const draw = useCallback(async () => {
    setIsDrawing(true)
    setError(null)
    try {
      const result = await next.take(filters, excluded)
      if (!mounted.current) return
      if (!result.film) {
        setError(result.error ?? t("Le tirage a échoué. Réessayez.", "The draw failed. Try again."))
        return
      }
      setIsClearing(true)
      await new Promise((resolve) => setTimeout(resolve, CLEARING_MS))
      if (!mounted.current) return
      setFilm(result.film)
      setRefused([...refused, result.film.id])
      setDrawn(true)
    } catch {
      if (mounted.current) setError(t("La connexion a échoué. Réessayez.", "The connection failed. Try again."))
    } finally {
      if (mounted.current) {
        setIsDrawing(false)
        setIsClearing(false)
      }
    }
  }, [filters, next, refused, excluded, t])

  return { film, drawn, isDrawing, isClearing, error, draw }
}
