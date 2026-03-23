"use client"

import { useRef, type ReactNode, type MouseEvent } from "react"
import type { Rarity } from "@/types"

interface CardEffectsProps {
  readonly rarity: Rarity
  readonly interactive?: boolean
  readonly children: ReactNode
  readonly className?: string
}

export function CardEffects({
  rarity,
  interactive = false,
  children,
  className = "",
}: CardEffectsProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  function handleMouseMove(e: MouseEvent) {
    if (!interactive || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height

    const rotateX = (y - 0.5) * -20
    const rotateY = (x - 0.5) * 20

    cardRef.current.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`

    // Move light reflection
    const shine = cardRef.current.querySelector<HTMLElement>(".card-shine")
    if (shine) {
      shine.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.25) 0%, transparent 60%)`
    }
  }

  function handleMouseLeave() {
    if (!interactive || !cardRef.current) return
    cardRef.current.style.transform = "perspective(600px) rotateX(0deg) rotateY(0deg)"
    const shine = cardRef.current.querySelector<HTMLElement>(".card-shine")
    if (shine) {
      shine.style.background = "transparent"
    }
  }

  const effectClass = getEffectClass(rarity)

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-transform duration-200 ease-out ${effectClass} ${className}`}
      style={{ transformStyle: "preserve-3d" }}
    >
      {children}

      {/* Shine overlay for interactive tilt */}
      {interactive && (
        <div className="card-shine absolute inset-0 rounded-xl pointer-events-none z-10" />
      )}

      {/* Holo overlay by rarity */}
      {rarity !== "common" && (
        <div
          className={`absolute inset-0 rounded-xl pointer-events-none z-20 ${getHoloClass(rarity)}`}
        />
      )}
    </div>
  )
}

function getEffectClass(rarity: Rarity): string {
  switch (rarity) {
    case "common":
      return ""
    case "uncommon":
      return "hover:scale-[1.02]"
    case "rare":
      return "hover:scale-[1.03]"
    case "epic":
      return "hover:scale-[1.03] card-glow-epic"
    case "legendary":
      return "hover:scale-[1.03] card-glow-legendary"
  }
}

function getHoloClass(rarity: Rarity): string {
  switch (rarity) {
    case "common":
      return ""
    case "uncommon":
      return "card-holo-shimmer"
    case "rare":
      return "card-holo-rainbow"
    case "epic":
      return "card-holo-sparkle"
    case "legendary":
      return "card-holo-aurora"
  }
}
