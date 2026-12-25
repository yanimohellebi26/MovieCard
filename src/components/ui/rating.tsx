"use client"

import { useLanguage } from "@/lib/i18n/client"
import { cn } from "@/lib/utils/cn"

interface RatingProps {
  readonly value: number
  readonly onChange: (value: number) => void
}

/** A mark out of ten, as ten boxes to tick. */
export function Rating({ value, onChange }: RatingProps) {
  const { t } = useLanguage()
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{t("Votre note sur 10", "Your rating out of 10")}</legend>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((mark) => (
          <label
            key={mark}
            className={cn(
              "poster-type grid h-12 cursor-pointer place-items-center border text-2xl transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
              mark === value
                ? "border-foreground bg-foreground text-background"
                : "border-field hover:border-foreground"
            )}
          >
            <input
              type="radio"
              name="rating"
              value={mark}
              checked={mark === value}
              onChange={() => onChange(mark)}
              className="sr-only"
            />
            {mark}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
