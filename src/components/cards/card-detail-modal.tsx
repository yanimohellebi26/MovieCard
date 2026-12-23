import Link from "next/link"
import { buttonClass } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { RARITY_WEIGHTS } from "@/lib/card-engine/constants"
import { PRINT_LABELS } from "@/lib/card-engine/design"
import type { CatalogueFilm } from "@/lib/catalogue"
import { formatDate } from "@/lib/utils/format"
import type { Card } from "@/types"
import { CardExport } from "./card-export"
import { LobbyCard } from "./lobby-card"

interface CardDetailModalProps {
  readonly card: Card
  readonly film: CatalogueFilm
  readonly total: number
  readonly onClose: () => void
}

export function CardDetailModal({ card, film, total, onClose }: CardDetailModalProps) {
  return (
    <Modal onClose={onClose} title={film.title}>
      <LobbyCard
        film={film}
        seed={card.seed}
        rarity={card.rarity}
        number={film.number}
        total={total}
        serial={card.serial_number}
        large
      />
      <p className="mt-5 text-sm leading-relaxed text-muted">
        {PRINT_LABELS[card.rarity]}, {RARITY_WEIGHTS[card.rarity]} cartes sur 100. Tirée le{" "}
        {formatDate(card.created_at)}, graine {card.seed} : la même graine redonne toujours la même carte.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <CardExport card={card} film={film} total={total} />
        <Link href={`/movie/${film.id}`} className={buttonClass("secondary")}>
          Voir la fiche du film
        </Link>
      </div>
    </Modal>
  )
}
