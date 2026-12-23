"use client"

import { useEffect } from "react"
import Link from "next/link"

interface ErrorProps {
  readonly error: Error & { digest?: string }
  readonly reset: () => void
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("App error:", error)
  }, [error])

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-6 px-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[var(--foreground)] mb-2">
          Une erreur est survenue
        </h2>
        <p className="text-[var(--muted)] max-w-md">
          La page n&apos;a pas pu s&apos;afficher. Réessayez, ou revenez à l&apos;accueil.
        </p>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition-opacity"
        >
          Réessayer
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl border border-[var(--card-border)] text-[var(--foreground)] hover:bg-[var(--card-bg)] transition-colors"
        >
          Accueil
        </Link>
      </div>
    </div>
  )
}
