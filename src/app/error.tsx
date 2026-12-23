"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { Button, buttonClass } from "@/components/ui/button"

interface ErrorProps {
  readonly error: Error & { digest?: string }
  readonly reset: () => void
}

export default function PageError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("App error:", error)
  }, [error])

  return (
    <Page>
      <PageTitle title="La séance s'est interrompue">
        <p>La page n&apos;a pas pu s&apos;afficher. Réessayez, ou revenez à l&apos;accueil.</p>
      </PageTitle>
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Réessayer</Button>
        <Link href="/" className={buttonClass("secondary")}>Retour à l&apos;accueil</Link>
      </div>
    </Page>
  )
}
