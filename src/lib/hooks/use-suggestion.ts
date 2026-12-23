"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { CatalogueFilm } from "@/lib/catalogue"
import type { DrawFilters } from "@/lib/tonight"

/** Time for the letters to fall and the rails to be seen empty before the next title goes up. */
const CLEARING_MS = 700

/** The film on the marquee, starting with the film of the evening, and how to draw another. */
export function useSuggestion(first: CatalogueFilm | null) {
  const [film, setFilm] = useState(first)
  const [drawn, setDrawn] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const refused = useRef<string[]>([])
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const draw = useCallback(
    async (filters: DrawFilters) => {
      setIsDrawing(true)
      setError(null)
      if (film) refused.current = [...refused.current, film.id]

      const request = fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters, excludeIds: refused.current }),
      }).then(async (res) => ({ ok: res.ok, body: await res.json() }))

      try {
        const [{ ok, body }] = await Promise.all([
          request,
          new Promise((resolve) => setTimeout(resolve, CLEARING_MS)),
        ])
        if (!mounted.current) return
        if (ok) {
          setFilm(body.movie)
          setDrawn(true)
        } else {
          setError(body.error ?? "Le tirage a échoué. Réessayez.")
        }
      } catch {
        if (mounted.current) setError("La connexion a échoué. Réessayez.")
      } finally {
        if (mounted.current) setIsDrawing(false)
      }
    },
    [film]
  )

  return { film, drawn, isDrawing, error, draw }
}
