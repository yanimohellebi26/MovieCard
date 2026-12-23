"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Notice } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"
import { Select } from "@/components/ui/input"
import { RARITIES } from "@/lib/card-engine/constants"
import { PRINT_LABELS } from "@/lib/card-engine/design"
import type { CatalogueFilm } from "@/lib/catalogue"
import { readVisitorCards } from "@/lib/visitor-cards"
import type { Card, Rarity } from "@/types"
import { CardDetailModal } from "./card-detail-modal"
import { LobbyCard } from "./lobby-card"

interface CardGalleryProps {
  readonly cards: readonly Card[]
  readonly films: readonly CatalogueFilm[]
  readonly total: number
  /** The demo account: cards won while visiting live in this browser. */
  readonly visitor: boolean
}

interface HeldCard {
  readonly card: Card
  readonly film: CatalogueFilm
}

export function CardGallery({ cards, films, total, visitor }: CardGalleryProps) {
  const [won, setWon] = useState<readonly HeldCard[]>([])
  const [selected, setSelected] = useState<HeldCard | null>(null)
  const [rarity, setRarity] = useState<Rarity | "">("")
  const [sort, setSort] = useState<"date" | "rarity">("date")

  useEffect(() => {
    // Storage is only known in the browser, after the first render.
    if (visitor) queueMicrotask(() => setWon(readVisitorCards()))
  }, [visitor])

  const filmById = new Map(films.map((f) => [f.id, f]))
  const held: HeldCard[] = [
    ...won.filter((w) => !cards.some((c) => c.movie_id === w.film.id)),
    ...cards.flatMap((card) => {
      const film = filmById.get(card.movie_id)
      return film ? [{ card, film }] : []
    }),
  ]

  if (held.length === 0) {
    return (
      <Notice title="Le mur est encore vide">
        <p>
          Votre première carte arrive avec votre premier film : ouvrez sa fiche et choisissez « J&apos;ai vu ce film ».
        </p>
        <Link href="/" className={buttonClass("primary", "mt-6")}>
          Voir le film de ce soir
        </Link>
      </Notice>
    )
  }

  const shown = held
    .filter(({ card }) => !rarity || card.rarity === rarity)
    .toSorted(
      (a, b) =>
        (sort === "rarity" ? RARITIES.indexOf(b.card.rarity) - RARITIES.indexOf(a.card.rarity) : 0) ||
        Date.parse(b.card.created_at) - Date.parse(a.card.created_at)
    )

  return (
    <>
      <div className="mb-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-rule pb-6">
        <p className="text-[0.9375rem] text-muted">
          <span className="poster-type mr-2 text-3xl text-foreground">
            {held.length} / {total}
          </span>
          {held.length === 1 ? "carte" : "cartes"} du jeu
        </p>
        <div className="grid w-full grid-cols-2 gap-4 sm:w-auto">
          <Select label="Tirage" value={rarity} onChange={(e) => setRarity(e.target.value as Rarity | "")}>
            <option value="">Tous</option>
            {RARITIES.map((r) => (
              <option key={r} value={r}>
                {PRINT_LABELS[r]} ({held.filter(({ card }) => card.rarity === r).length})
              </option>
            ))}
          </Select>
          <Select label="Ordre" value={sort} onChange={(e) => setSort(e.target.value as "date" | "rarity")}>
            <option value="date">Plus récentes</option>
            <option value="rarity">Plus rares</option>
          </Select>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-10 text-muted">Aucune carte dans ce tirage pour l&apos;instant.</p>
      ) : (
        <ul className="grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.card.id}>
              <button
                type="button"
                onClick={() => setSelected(item)}
                aria-label={`Agrandir la carte de ${item.film.title}`}
                className="block w-full text-left transition-transform duration-200 hover:-translate-y-0.5"
              >
                <LobbyCard
                  film={item.film}
                  seed={item.card.seed}
                  rarity={item.card.rarity}
                  number={item.film.number}
                  total={total}
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <CardDetailModal card={selected.card} film={selected.film} total={total} onClose={() => setSelected(null)} />
      )}
    </>
  )
}
