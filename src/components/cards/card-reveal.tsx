"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles } from "lucide-react"
import type { Card, Movie } from "@/types"
import type { CardPalette } from "@/lib/card-engine/palettes"
import { RARITY_LABELS, RARITY_COLORS } from "@/lib/card-engine/constants"
import { CardRenderer } from "./card-renderer"

interface CardRevealProps {
  readonly card: Card
  readonly movie: Movie
  readonly palette: CardPalette
  readonly userRating: number
}

export function CardReveal({ card, movie, palette, userRating }: CardRevealProps) {
  const [phase, setPhase] = useState<"glow" | "reveal" | "done">("glow")

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("reveal"), 1200)
    const t2 = setTimeout(() => setPhase("done"), 2400)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  const rarityColor = RARITY_COLORS[card.rarity]
  const rarityLabel = RARITY_LABELS[card.rarity]

  return (
    <div className="flex flex-col items-center gap-6">
      <AnimatePresence mode="wait">
        {phase === "glow" && (
          <motion.div
            key="glow"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative w-[200px] aspect-[5/7] rounded-xl flex items-center justify-center"
            style={{
              background: `radial-gradient(circle, ${rarityColor}40, ${rarityColor}10)`,
              boxShadow: `0 0 60px ${rarityColor}50, 0 0 120px ${rarityColor}20`,
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-12 h-12" style={{ color: rarityColor }} />
            </motion.div>
          </motion.div>
        )}

        {(phase === "reveal" || phase === "done") && (
          <motion.div
            key="card"
            initial={{ rotateY: 180, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
            style={{ perspective: 1000 }}
          >
            <CardRenderer
              movie={movie}
              rarity={card.rarity}
              palette={palette}
              serialNumber={card.serial_number}
              userRating={userRating}
              traits={{
                background: card.traits.background,
                border: card.traits.border,
                holo_effect: card.traits.holo_effect,
                texture: card.traits.texture,
                accent: card.traits.accent,
                typography: card.traits.typography,
              }}
              mode="full"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "done" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <p className="text-sm font-bold" style={{ color: rarityColor }}>
            {rarityLabel}
          </p>
          <p className="text-xs text-[var(--muted)]">
            Carte n° {String(card.serial_number).padStart(4, "0")}
          </p>
        </motion.div>
      )}
    </div>
  )
}
