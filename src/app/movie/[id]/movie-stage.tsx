"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { LobbyCard } from "@/components/cards/lobby-card"
import { Button, buttonClass } from "@/components/ui/button"
import { RARITY_WEIGHTS } from "@/lib/card-engine/constants"
import { PRINT_LABELS } from "@/lib/card-engine/design"
import { hashString } from "@/lib/card-engine/prng"
import type { CatalogueFilm } from "@/lib/catalogue"
import { readVisitorCards, winVisitorCard } from "@/lib/visitor-cards"
import type { Card, MovieStatus } from "@/types"

interface MovieStageProps {
  readonly film: CatalogueFilm
  readonly total: number
  readonly ownedCard: Card | null
  readonly status: MovieStatus | null
  readonly rated: boolean
  readonly signedIn: boolean
  /** Set for the visitor account: number of the first card printed in this browser. */
  readonly visitorSerial: number | null
  readonly children: ReactNode
}

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

/** The film as a large lobby card, what is known about it, and what can be done with it. */
export function MovieStage({
  film, total, ownedCard, status, rated, signedIn, visitorSerial, children,
}: MovieStageProps) {
  const [card, setCard] = useState(ownedCard)
  const [currentStatus, setStatus] = useState(status)
  const [justWon, setJustWon] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const visitor = visitorSerial !== null
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!visitor || ownedCard) return
    const kept = readVisitorCards().find((c) => c.film.id === film.id)
    if (kept) queueMicrotask(() => setCard(kept.card))
  }, [visitor, ownedCard, film.id])

  // On a phone the button is below the card: go back up to watch it develop.
  useEffect(() => {
    if (!justWon) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    stage.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" })
  }, [justWon])

  async function planTonight() {
    setBusy(true)
    setError(null)
    try {
      const res = await post("/api/user-movies", { movieId: film.id, status: "watching" })
      if (!res.ok) throw new Error()
      setStatus("watching")
    } catch {
      setError("Le film n'a pas pu être noté. Réessayez.")
    } finally {
      setBusy(false)
    }
  }

  async function markWatched() {
    setError(null)
    if (visitorSerial !== null) {
      setCard(winVisitorCard(film, visitorSerial).card)
      setJustWon(true)
      return
    }
    setBusy(true)
    try {
      const saved = await post("/api/user-movies", { movieId: film.id, status: "watched" })
      if (!saved.ok) throw new Error()
      setStatus("watched")
      // Anecdotes and analysis are written in the background, for the review page.
      void post("/api/movies/enrich", { movieId: film.id }).catch(() => {})
      const res = await post("/api/cards/generate", { movieId: film.id })
      if (!res.ok) throw new Error()
      const { card: printed, created } = (await res.json()) as { card: Card; created?: boolean }
      setCard(printed)
      setJustWon(created === true)
    } catch {
      setError("La carte n'a pas pu être tirée. Réessayez.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div ref={stage} className="grid gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center">
      <LobbyCard
        key={card?.id ?? "film"}
        film={film}
        seed={card?.seed ?? hashString(film.title)}
        rarity={card?.rarity ?? "rare"}
        number={film.number}
        total={total}
        serial={card?.serial_number}
        developing={justWon}
        large
      />

      <div>
        {children}

        <div className="mt-7 border-t border-rule pt-6">
          <p className="mb-4 text-sm leading-relaxed text-muted" aria-live="polite">
            {justWon && card
              ? `Votre carte est tirée : ${PRINT_LABELS[card.rarity].toLowerCase()}, ${RARITY_WEIGHTS[card.rarity]} cartes sur 100.${visitor ? " Elle reste dans ce navigateur." : ""}`
              : card
                ? `Cette carte est dans votre collection : ${PRINT_LABELS[card.rarity].toLowerCase()}.`
                : currentStatus === "watching"
                  ? "Au programme de votre soirée. Revenez après la séance pour tirer sa carte."
                  : "Une fois le film vu, vous tirez sa carte. Le sort décide du tirage."}
          </p>
          <div className="flex flex-wrap gap-3">
            {!signedIn && (
              <>
                <Link href={`/login?redirect=/movie/${film.id}`} className={buttonClass()}>
                  Se connecter pour tirer sa carte
                </Link>
                <Link href="/visiteur" prefetch={false} className={buttonClass("secondary")}>
                  Essayer en visiteur
                </Link>
              </>
            )}
            {signedIn && !card && (
              <Button onClick={markWatched} loading={busy}>
                {busy ? "Un instant…" : "J'ai vu ce film"}
              </Button>
            )}
            {signedIn && !card && !visitor && currentStatus !== "watching" && currentStatus !== "watched" && (
              <Button variant="secondary" onClick={planTonight} disabled={busy}>
                Je le regarde ce soir
              </Button>
            )}
            {card && (
              <Link href="/collection" className={buttonClass(justWon ? "primary" : "secondary")}>
                Voir ma collection
              </Link>
            )}
            {card && currentStatus === "watched" && (
              <Link href={`/movie/${film.id}/review`} className={buttonClass("secondary")}>
                {rated ? "Revoir mon avis" : "Donner mon avis"}
              </Link>
            )}
          </div>
          {error && (
            <p role="alert" className="mt-4 text-sm text-error">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
