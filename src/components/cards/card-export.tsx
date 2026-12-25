"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/client"
import type { HeldCard } from "./card-gallery"
import { LobbyCard } from "./lobby-card"

interface CardExportProps extends HeldCard {
  readonly total: number
}

/** Saves the card as a 2100 × 1650 image, the 14 × 11 format of a lobby card. */
export function CardExport({ card, film, total }: CardExportProps) {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"idle" | "working" | "failed">("idle")

  async function handleExport() {
    if (!ref.current) return
    setState("working")
    try {
      const { toPng } = await import("html-to-image")
      // TMDB only allows other origins on requests that carry one. The copy cached by the <img>
      // of the page was fetched without, so the pictures are asked for again.
      const dataUrl = await toPng(ref.current, { width: 1050, height: 825, pixelRatio: 2, cacheBust: true })
      const link = document.createElement("a")
      const name = film.title.normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()
      link.download = `moviecard-${film.number}-${name}.png`
      link.href = dataUrl
      link.click()
      setState("idle")
    } catch {
      setState("failed")
    }
  }

  return (
    <>
      <div className="fixed left-[-9999px] top-0" aria-hidden="true">
        <div ref={ref} style={{ width: 1050, height: 825 }}>
          <LobbyCard
            film={film}
            seed={card.seed}
            rarity={card.rarity}
            number={film.number}
            total={total}
            serial={card.serial}
            large
          />
        </div>
      </div>
      <Button onClick={handleExport} loading={state === "working"}>
        {state === "working" ? t("Préparation…", "Preparing…") : t("Télécharger l'image", "Download the image")}
      </Button>
      {state === "failed" && (
        <p role="alert" className="w-full text-sm text-error">
          {t(
            "L'image n'a pas pu être préparée. Vérifiez la connexion et réessayez.",
            "The image could not be prepared. Check your connection and try again."
          )}
        </p>
      )}
    </>
  )
}
