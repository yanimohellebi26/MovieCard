"use client"

import { useState } from "react"
import Link from "next/link"
import { NotKept } from "@/components/journal/not-kept"
import { Notice } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"
import { Select } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { RARITIES } from "@/lib/card-engine/constants"
import { PRINT_LABELS } from "@/lib/card-engine/design"
import type { CatalogueFilm } from "@/lib/catalogue"
import { useLanguage } from "@/lib/i18n/client"
import type { Journal, JournalCard } from "@/lib/journal/journal"
import { useJournal } from "@/lib/journal/store"
import type { Rarity } from "@/types"
import { CardDetailModal } from "./card-detail-modal"
import { LobbyCard } from "./lobby-card"

interface CardGalleryProps {
  /** The journal of an account or of the example. Without it, the one of this browser is shown. */
  readonly journal?: Journal
  readonly films: readonly CatalogueFilm[]
}

export interface HeldCard {
  readonly card: JournalCard
  readonly film: CatalogueFilm
}

export function CardGallery({ journal: given, films }: CardGalleryProps) {
  const { lang, t } = useLanguage()
  const own = useJournal()
  const journal = given ?? own
  const [selected, setSelected] = useState<HeldCard | null>(null)
  const [rarity, setRarity] = useState<Rarity | "">("")
  const [sort, setSort] = useState<"date" | "rarity">("date")

  // The server does not know this browser's cards: a short wait, not an empty wall.
  if (!journal) return <Skeleton className="h-64" />

  const filmById = new Map(films.map((f) => [f.id, f]))
  const held: HeldCard[] = journal.flatMap(({ card, filmId }) => {
    const film = filmById.get(filmId)
    return card && film ? [{ card, film }] : []
  })

  if (held.length === 0) {
    return (
      <Notice title={t("Le mur est encore vide", "The wall is still empty")}>
        <p>
          {t(
            "Votre première carte arrive avec votre premier film : ouvrez sa fiche et choisissez « J'ai vu ce film ».",
            "Your first card comes with your first film: open its page and choose “I've seen this film”."
          )}
        </p>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/" className={buttonClass("primary")}>{t("Voir le film de ce soir", "See tonight's film")}</Link>
          <Link href="/example" className="text-link py-2">{t("Voir une collection d'exemple", "See an example collection")}</Link>
        </p>
      </Notice>
    )
  }

  const shown = held
    .filter(({ card }) => !rarity || card.rarity === rarity)
    .toSorted(
      (a, b) =>
        (sort === "rarity" ? RARITIES.indexOf(b.card.rarity) - RARITIES.indexOf(a.card.rarity) : 0) ||
        Date.parse(b.card.createdAt) - Date.parse(a.card.createdAt)
    )
  const total = films.length

  return (
    <>
      {!given && <NotKept />}
      <div className="mb-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-rule pb-6">
        <p className="text-[0.9375rem] text-muted">
          <span className="poster-type mr-2 text-3xl text-foreground">
            {held.length} / {total}
          </span>
          {held.length === 1 ? t("carte du jeu", "card of the set") : t("cartes du jeu", "cards of the set")}
        </p>
        <div className="grid w-full grid-cols-2 gap-4 sm:w-auto">
          <Select label={t("Tirage", "Print")} value={rarity} onChange={(e) => setRarity(e.target.value as Rarity | "")}>
            <option value="">{t("Tous", "All")}</option>
            {RARITIES.map((r) => (
              <option key={r} value={r}>
                {PRINT_LABELS[lang][r]} ({held.filter(({ card }) => card.rarity === r).length})
              </option>
            ))}
          </Select>
          <Select label={t("Ordre", "Order")} value={sort} onChange={(e) => setSort(e.target.value as "date" | "rarity")}>
            <option value="date">{t("Plus récentes", "Newest")}</option>
            <option value="rarity">{t("Plus rares", "Rarest")}</option>
          </Select>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-10 text-muted">{t("Aucune carte dans ce tirage pour l'instant.", "No card in this print yet.")}</p>
      ) : (
        <ul className="grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.film.id}>
              <button
                type="button"
                onClick={() => setSelected(item)}
                aria-label={t(`Agrandir la carte de ${item.film.title}`, `Enlarge the card of ${item.film.title}`)}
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

      {selected && <CardDetailModal {...selected} total={total} onClose={() => setSelected(null)} />}
    </>
  )
}
