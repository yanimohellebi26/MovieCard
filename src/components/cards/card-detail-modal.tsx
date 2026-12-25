"use client"

import Link from "next/link"
import { buttonClass } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { RARITY_WEIGHTS } from "@/lib/card-engine/constants"
import { PRINT_LABELS } from "@/lib/card-engine/design"
import { useLanguage } from "@/lib/i18n/client"
import { formatDate } from "@/lib/utils/format"
import { CardExport } from "./card-export"
import type { HeldCard } from "./card-gallery"
import { LobbyCard } from "./lobby-card"

interface CardDetailModalProps extends HeldCard {
  readonly total: number
  readonly onClose: () => void
}

export function CardDetailModal({ card, film, total, onClose }: CardDetailModalProps) {
  const { lang, t } = useLanguage()
  const print = `${PRINT_LABELS[lang][card.rarity]}, ${RARITY_WEIGHTS[card.rarity]}`
  const date = formatDate(card.createdAt, lang)
  return (
    <Modal onClose={onClose} title={film.title}>
      <LobbyCard
        film={film}
        seed={card.seed}
        rarity={card.rarity}
        number={film.number}
        total={total}
        serial={card.serial}
        large
      />
      <p className="mt-5 text-sm leading-relaxed text-muted">
        {t(
          `${print} cartes sur 100. Tirée le ${date}, graine ${card.seed} : la même graine redonne toujours la même carte.`,
          `${print} cards in 100. Printed on ${date}, seed ${card.seed}: the same seed always gives the same card.`
        )}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <CardExport card={card} film={film} total={total} />
        <Link href={`/movie/${film.id}`} className={buttonClass("secondary")}>
          {t("Voir la fiche du film", "Open this film")}
        </Link>
      </div>
    </Modal>
  )
}
