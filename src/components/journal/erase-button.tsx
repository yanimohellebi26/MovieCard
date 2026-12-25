"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/client"
import { eraseEverything } from "@/lib/journal/store"

/** Removes everything kept in this browser, after a second click. */
export function EraseButton() {
  const { t } = useLanguage()
  const [state, setState] = useState<"idle" | "asking" | "done">("idle")

  if (state === "asking") {
    return (
      <div role="group" aria-label={t("Confirmation", "Confirmation")}>
        <p className="mb-3 text-sm leading-relaxed">
          {t(
            "Vos films, cartes, notes, avis et votre conversation avec CinéBot seront effacés de cet appareil. Rien ne pourra les ramener.",
            "Your films, cards, ratings, reviews and CinéBot conversation will be erased from this device. Nothing can bring them back."
          )}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => {
              eraseEverything()
              setState("done")
            }}
          >
            {t("Tout effacer", "Erase everything")}
          </Button>
          <Button variant="secondary" onClick={() => setState("idle")}>{t("Garder", "Keep it")}</Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Button variant="secondary" onClick={() => setState("asking")}>
        {t("Effacer mes données de cet appareil", "Erase my data from this device")}
      </Button>
      {state === "done" && (
        <p role="status" className="mt-3 text-sm">{t("Tout est effacé.", "Everything is erased.")}</p>
      )}
    </div>
  )
}
