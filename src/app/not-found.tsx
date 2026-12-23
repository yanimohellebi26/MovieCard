import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Page introuvable | MovieCard" }

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="font-display text-5xl text-[var(--foreground)]">Cette page n&apos;est pas à l&apos;affiche</h1>
      <p className="max-w-md text-[var(--muted)]">
        L&apos;adresse est fausse ou le film n&apos;est plus au catalogue.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/catalog" className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-black font-semibold">
          Retour au catalogue
        </Link>
        <Link href="/" className="px-5 py-2.5 rounded-lg border border-[var(--card-border)] text-[var(--foreground)]">
          Accueil
        </Link>
      </div>
    </div>
  )
}
