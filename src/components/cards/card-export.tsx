"use client"

import { useRef, useState } from "react"
import { toPng } from "html-to-image"
import type { Movie, Card } from "@/types"
import type { CardPalette } from "@/lib/card-engine/palettes"
import { CardRenderer } from "./card-renderer"
import { Button } from "@/components/ui/button"

interface CardExportProps {
  readonly card: Card
  readonly movie: Movie
  readonly palette: CardPalette
}

export function CardExport({ card, movie, palette }: CardExportProps) {
  const exportRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    if (!exportRef.current) return
    setExporting(true)

    try {
      const dataUrl = await toPng(exportRef.current, {
        width: 700,
        height: 980,
        pixelRatio: 2,
      })

      const link = document.createElement("a")
      link.download = `moviecard-${movie.title.replace(/\s+/g, "-").toLowerCase()}-${card.serial_number}.png`
      link.href = dataUrl
      link.click()
    } catch {
      // Export failed silently
    } finally {
      setExporting(false)
    }
  }

  return (
    <div>
      {/* Hidden render target for export */}
      <div className="fixed -left-[9999px] -top-[9999px]">
        <div ref={exportRef}>
          <CardRenderer
            movie={movie}
            rarity={card.rarity}
            palette={palette}
            serialNumber={card.serial_number}
            userRating={0}
            traits={card.traits}
            mode="export"
          />
        </div>
      </div>

      <Button
        variant="secondary"
        onClick={handleExport}
        loading={exporting}
        size="sm"
      >
        Télécharger PNG
      </Button>
    </div>
  )
}
