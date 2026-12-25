"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { LobbyCard } from "@/components/cards/lobby-card"
import { NotKept } from "@/components/journal/not-kept"
import { Button, buttonClass } from "@/components/ui/button"
import { RARITY_WEIGHTS } from "@/lib/card-engine/constants"
import { PRINT_LABELS } from "@/lib/card-engine/design"
import { hashString } from "@/lib/card-engine/prng"
import type { CatalogueFilm } from "@/lib/catalogue"
import { useLanguage } from "@/lib/i18n/client"
import { findEntry, planFilm, watchFilm, type JournalEntry } from "@/lib/journal/journal"
import { updateJournal, useJournal } from "@/lib/journal/store"
import type { Card } from "@/types"

/** What is known of this film for the person: from their account, or from this browser. */
export type StageEntry = Pick<JournalEntry, "status" | "rating" | "card">

interface MovieStageProps {
  readonly film: CatalogueFilm
  readonly total: number
  /** Undefined without an account: the journal of this browser is used instead. */
  readonly accountEntry?: StageEntry | null
  readonly children: ReactNode
}

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

/** The film as a large lobby card, what is known about it, and what can be done with it. */
export function MovieStage({ film, total, accountEntry, children }: MovieStageProps) {
  const { lang, t } = useLanguage()
  const signedIn = accountEntry !== undefined
  const journal = useJournal()
  const [saved, setSaved] = useState<StageEntry | null>(accountEntry ?? null)
  const [justWon, setJustWon] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stage = useRef<HTMLDivElement>(null)

  const entry = signedIn ? saved : findEntry(journal ?? [], film.id)
  const card = entry?.card ?? null
  const status = entry?.status ?? null

  // On a phone the button is below the card: go back up to watch it develop.
  useEffect(() => {
    if (!justWon) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    stage.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" })
  }, [justWon])

  async function planTonight() {
    setError(null)
    if (!signedIn) {
      updateJournal((j) => planFilm(j, film.id))
      return
    }
    setBusy(true)
    try {
      const res = await post("/api/user-movies", { movieId: film.id, status: "watching" })
      if (!res.ok) throw new Error()
      setSaved({ status: "watching", rating: null, card: null })
    } catch {
      setError(t("Le film n'a pas pu être noté. Réessayez.", "The film could not be saved. Try again."))
    } finally {
      setBusy(false)
    }
  }

  async function markWatched() {
    setError(null)
    if (!signedIn) {
      updateJournal((j) => watchFilm(j, film.id))
      setJustWon(true)
      return
    }
    setBusy(true)
    try {
      const res = await post("/api/user-movies", { movieId: film.id, status: "watched" })
      if (!res.ok) throw new Error()
      setSaved((s) => ({ status: "watched", rating: s?.rating ?? null, card: s?.card ?? null }))
      // Anecdotes and analysis are written in the background, for the review page.
      void post("/api/movies/enrich", { movieId: film.id }).catch(() => {})
      const printed = await post("/api/cards/generate", { movieId: film.id })
      if (!printed.ok) throw new Error()
      const { card: won, created } = (await printed.json()) as { card: Card; created?: boolean }
      setSaved((s) => ({
        status: "watched",
        rating: s?.rating ?? null,
        card: { seed: won.seed, rarity: won.rarity, serial: won.serial_number, createdAt: won.created_at },
      }))
      setJustWon(created === true)
    } catch {
      setError(t("La carte n'a pas pu être tirée. Réessayez.", "The card could not be printed. Try again."))
    } finally {
      setBusy(false)
    }
  }

  function message(): string {
    if (card) {
      const print = PRINT_LABELS[lang][card.rarity].toLowerCase()
      return justWon
        ? t(
            `Votre carte est tirée : ${print}, ${RARITY_WEIGHTS[card.rarity]} cartes sur 100.`,
            `Your card is printed: ${print}, ${RARITY_WEIGHTS[card.rarity]} cards in 100.`
          )
        : t(`Cette carte est dans votre collection : ${print}.`, `This card is in your collection: ${print}.`)
    }
    return status === "watching"
      ? t(
          "Au programme de votre soirée. Revenez après la séance pour tirer sa carte.",
          "On your program for tonight. Come back after the film to get its card."
        )
      : t(
          "Une fois le film vu, vous tirez sa carte. Le sort décide du tirage.",
          "Once you have seen the film, you get its card. Chance decides the print."
        )
  }

  return (
    <div ref={stage} className="grid gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center">
      <LobbyCard
        key={card?.seed ?? "film"}
        film={film}
        seed={card?.seed ?? hashString(film.title)}
        rarity={card?.rarity ?? "rare"}
        number={film.number}
        total={total}
        serial={card?.serial}
        developing={justWon}
        large
      />

      <div>
        {children}

        <div className="mt-7 border-t border-rule pt-6">
          <p className="mb-4 text-sm leading-relaxed text-muted" aria-live="polite">
            {message()}
          </p>
          {entry && !signedIn && <NotKept />}
          <div className="flex flex-wrap gap-3">
            {!card && (
              <Button onClick={markWatched} loading={busy}>
                {busy ? t("Un instant…", "One moment…") : t("J'ai vu ce film", "I've seen this film")}
              </Button>
            )}
            {!card && status === null && (
              <Button variant="secondary" onClick={planTonight} disabled={busy}>
                {t("Je le regarde ce soir", "Watching it tonight")}
              </Button>
            )}
            {card && (
              <Link href="/collection" className={buttonClass(justWon ? "primary" : "secondary")}>
                {t("Voir ma collection", "See my collection")}
              </Link>
            )}
            {card && (
              <Link href={`/movie/${film.id}/review`} className={buttonClass("secondary")}>
                {entry?.rating ? t("Revoir mon avis", "Edit my review") : t("Donner mon avis", "Rate this film")}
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
