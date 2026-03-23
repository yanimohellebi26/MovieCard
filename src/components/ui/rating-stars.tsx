"use client"

import { useState } from "react"
import { cn } from "@/lib/utils/cn"

interface RatingStarsProps {
  value: number
  onChange?: (value: number) => void
  max?: number
  size?: "sm" | "md" | "lg"
  readonly?: boolean
}

const sizeMap = {
  sm: "text-lg gap-0.5",
  md: "text-2xl gap-1",
  lg: "text-3xl gap-1.5",
}

export function RatingStars({
  value,
  onChange,
  max = 10,
  size = "md",
  readonly = false,
}: RatingStarsProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const displayValue = hoverValue ?? value

  return (
    <div
      className={cn("inline-flex items-center", sizeMap[size])}
      onMouseLeave={() => setHoverValue(null)}
    >
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1
        const isFilled = starValue <= displayValue

        return (
          <button
            key={i}
            type="button"
            disabled={readonly}
            className={cn(
              "transition-all duration-150 select-none",
              readonly ? "cursor-default" : "cursor-pointer hover:scale-110",
              isFilled ? "text-[var(--accent)]" : "text-[var(--card-border)]"
            )}
            onClick={() => onChange?.(starValue)}
            onMouseEnter={() => !readonly && setHoverValue(starValue)}
            aria-label={`${starValue} sur ${max}`}
          >
            ★
          </button>
        )
      })}

      {displayValue > 0 && (
        <span className="ml-2 text-sm text-[var(--muted)]">
          {displayValue}/{max}
        </span>
      )}
    </div>
  )
}
