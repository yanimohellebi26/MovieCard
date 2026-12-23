"use client"

import { useState } from "react"
import type { Card, Movie, Rarity } from "@/types"
import { CardRenderer } from "./card-renderer"
import { CardDetailModal } from "./card-detail-modal"

interface CardGalleryProps {
  readonly cards: readonly Card[]
  readonly movies: ReadonlyMap<string, Movie>
}

export function CardGallery({ cards, movies }: CardGalleryProps) {
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [filterRarity, setFilterRarity] = useState<Rarity | "">("")
  const [sortBy, setSortBy] = useState<"date" | "rarity" | "rating">("date")

  const rarityOrder: Record<Rarity, number> = {
    common: 0,
    uncommon: 1,
    rare: 2,
    epic: 3,
    legendary: 4,
  }

  const filtered = cards
    .filter((c) => !filterRarity || c.rarity === filterRarity)
    .toSorted((a, b) => {
      switch (sortBy) {
        case "rarity":
          return rarityOrder[b.rarity] - rarityOrder[a.rarity]
        case "rating":
          return 0 // Cards don't carry rating directly
        case "date":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

  const selectedMovie = selectedCard ? movies.get(selectedCard.movie_id) : undefined

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filterRarity}
          onChange={(e) => setFilterRarity(e.target.value as Rarity | "")}
          className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        >
          <option value="">Tous les tirages</option>
          <option value="common">Commune</option>
          <option value="uncommon">Peu commune</option>
          <option value="rare">Rare</option>
          <option value="epic">Épique</option>
          <option value="legendary">Légendaire</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "date" | "rarity" | "rating")}
          className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        >
          <option value="date">Plus récentes</option>
          <option value="rarity">Par rareté</option>
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-[var(--muted)]">
          <p className="text-lg">Aucune carte pour l&apos;instant</p>
          <p className="text-sm mt-1">
            Chaque film vu donne une carte.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((card) => {
            const movie = movies.get(card.movie_id)
            if (!movie) return null

            const palette = extractPalette(card)

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedCard(card)}
                className="transition-transform hover:scale-105 cursor-pointer"
              >
                <CardRenderer
                  movie={movie}
                  rarity={card.rarity}
                  palette={palette}
                  serialNumber={card.serial_number}
                  userRating={0}
                  traits={card.traits}
                  mode="preview"
                />
              </button>
            )
          })}
        </div>
      )}

      {/* Detail modal */}
      {selectedCard && selectedMovie && (
        <CardDetailModal
          card={selectedCard}
          movie={selectedMovie}
          palette={extractPalette(selectedCard)}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </div>
  )
}

function extractPalette(card: Card) {
  const p = card.traits.palette
  return {
    primary: p[0] ?? "#1a1a2e",
    secondary: p[1] ?? "#16213e",
    tertiary: p[2] ?? "#0f3460",
    accent: p[3] ?? "#e94560",
  }
}
