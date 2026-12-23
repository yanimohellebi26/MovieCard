"use client"

import Link from "next/link"
import type { Card, Movie } from "@/types"
import type { CardPalette } from "@/lib/card-engine/palettes"
import { Modal } from "@/components/ui/modal"
import { CardRenderer } from "./card-renderer"
import { CardExport } from "./card-export"
import { CardRarityBadge } from "./card-rarity-badge"
import { formatDate } from "@/lib/utils/format"

interface CardDetailModalProps {
  readonly card: Card
  readonly movie: Movie
  readonly palette: CardPalette
  readonly onClose: () => void
}

export function CardDetailModal({
  card,
  movie,
  palette,
  onClose,
}: CardDetailModalProps) {
  return (
    <Modal open onClose={onClose} title={movie.title}>
      <div className="flex flex-col items-center gap-6">
        {/* Card in full mode */}
        <CardRenderer
          movie={movie}
          rarity={card.rarity}
          palette={palette}
          serialNumber={card.serial_number}
          userRating={0}
          traits={card.traits}
          mode="full"
        />

        {/* Info */}
        <div className="w-full space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <CardRarityBadge rarity={card.rarity} size="md" />
            <span className="text-[var(--muted)] font-mono">
              #{String(card.serial_number).padStart(4, "0")}
            </span>
          </div>

          <div className="flex justify-between text-[var(--muted)]">
            <span>Générée le</span>
            <span className="text-[var(--foreground)]">
              {formatDate(card.created_at)}
            </span>
          </div>

          <div className="flex justify-between text-[var(--muted)]">
            <span>Graine du tirage</span>
            <span className="text-[var(--foreground)] font-mono text-xs">
              {card.seed}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 w-full">
          <CardExport card={card} movie={movie} palette={palette} />
          <Link
            href={`/movie/${movie.id}`}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-sm text-[var(--foreground)] hover:bg-white/5 transition-colors"
          >
            Voir la fiche
          </Link>
        </div>
      </div>
    </Modal>
  )
}
