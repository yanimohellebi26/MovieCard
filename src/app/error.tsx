"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { Button, buttonClass } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/client"

interface ErrorProps {
  readonly error: Error & { digest?: string }
  readonly reset: () => void
}

export default function PageError({ error, reset }: ErrorProps) {
  const { t } = useLanguage()
  useEffect(() => {
    console.error("App error:", error)
  }, [error])

  return (
    <Page>
      <PageTitle title={t("La séance s'est interrompue", "The show was interrupted")}>
        <p>
          {t(
            "La page n'a pas pu s'afficher. Réessayez, ou revenez à l'accueil.",
            "The page could not be displayed. Try again, or go back to the home page."
          )}
        </p>
      </PageTitle>
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>{t("Réessayer", "Try again")}</Button>
        <Link href="/" className={buttonClass("secondary")}>{t("Retour à l'accueil", "Back to the home page")}</Link>
      </div>
    </Page>
  )
}
