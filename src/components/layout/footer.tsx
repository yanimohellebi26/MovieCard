"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

const FALLBACK_TITLES = [
  "Seven Samurai", "Parasite", "Spirited Away", "Cinema Paradiso",
  "In the Mood for Love", "Stalker", "Rashomon", "Akira",
  "The 400 Blows", "Metropolis", "Pan's Labyrinth", "Bicycle Thieves",
]

export function Footer() {
  const [titles, setTitles] = useState<readonly string[]>(FALLBACK_TITLES)

  useEffect(() => {
    fetch("/api/movies/posters")
      .then((r) => r.json())
      .then((data) => {
        if (data.posters?.length > 0) {
          const movieTitles = data.posters.map(
            (p: { title: string; year: number }) => `${p.title} (${p.year})`
          )
          setTitles(movieTitles)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <footer className="border-t border-[var(--card-border)] mt-auto">
      {/* Now Playing ticker */}
      <div className="overflow-hidden border-b border-[var(--card-border)]/50 py-2 h-8 flex items-center">
        <div className="footer-ticker">
          {[...titles, ...titles].map((title, i) => (
            <span key={`${title}-${i}`} className="inline-flex items-center gap-2 text-xs text-[var(--muted)]/60 shrink-0">
              <span className="w-1 h-1 rounded-full bg-[var(--accent)]/40 shrink-0" />
              <span className="italic whitespace-nowrap">{title}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex flex-col gap-1">
            <span className="text-sm font-bold tracking-tight text-[var(--foreground)]">
              Movie<span className="text-[var(--accent)]">Card</span>
            </span>
            <p className="text-xs text-[var(--muted)]">
              341 films du cinéma mondial, de 1920 à aujourd&apos;hui
            </p>
          </div>

          {/* Nav links */}
          <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
            <Link href="/" className="hover:text-[var(--foreground)] transition-colors">
              Accueil
            </Link>
            <span className="text-[var(--card-border)]">·</span>
            <Link href="/collection" className="hover:text-[var(--foreground)] transition-colors">
              Collection
            </Link>
            <span className="text-[var(--card-border)]">·</span>
            <Link href="/progress" className="hover:text-[var(--foreground)] transition-colors">
              Progression
            </Link>
          </div>

          {/* Copyright */}
          <p className="text-xs text-[var(--muted)]/50">
            &copy; {new Date().getFullYear()} MovieCard
          </p>
        </div>
      </div>
    </footer>
  )
}
