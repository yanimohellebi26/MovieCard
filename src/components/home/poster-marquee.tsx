"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"

interface PosterData {
  readonly id: string
  readonly title: string
  readonly poster_url: string
  readonly year: number
}

function PosterCard({ poster }: { readonly poster: PosterData }) {
  return (
    <div className="relative flex-shrink-0 w-[120px] h-[175px] rounded-lg overflow-hidden group">
      <img
        src={poster.poster_url}
        alt={poster.title}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="absolute bottom-0 inset-x-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <p className="text-[10px] font-medium text-white leading-tight truncate">
          {poster.title}
        </p>
        <p className="text-[9px] text-white/60">{poster.year}</p>
      </div>
    </div>
  )
}

// Cinematic titles for the CSS-only fallback grid
const FILM_TITLES = [
  "Seven Samurai", "Parasite", "Spirited Away", "Oldboy",
  "Cinema Paradiso", "Amélie", "In the Mood for Love", "Stalker",
  "Rashomon", "Solaris", "Akira", "Perfect Blue",
  "The 400 Blows", "8½", "Metropolis", "Nosferatu",
  "Pan's Labyrinth", "Roma", "Bicycle Thieves", "Ikiru",
  "Persona", "Breathless", "La Haine", "Chungking Express",
]

function PlaceholderCard({ title, index }: { readonly title: string; readonly index: number }) {
  // Deterministic warm cinematic hues
  const hues = [25, 35, 200, 280, 350, 160, 45, 320, 210, 190, 15, 260]
  const hue = hues[index % hues.length]

  return (
    <div
      className="relative flex-shrink-0 w-[130px] h-[190px] rounded-lg overflow-hidden border border-white/[0.04]"
      style={{
        background: `linear-gradient(160deg, hsl(${hue} 35% 15%), hsl(${hue} 25% 6%))`,
      }}
    >
      {/* Film sprocket holes top */}
      <div className="absolute inset-x-0 top-0 h-5 bg-black/30 flex items-center justify-around px-1.5">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="w-2.5 h-1.5 rounded-[2px] bg-white/[0.06]" />
        ))}
      </div>

      {/* Film sprocket holes bottom */}
      <div className="absolute inset-x-0 bottom-0 h-5 bg-black/30 flex items-center justify-around px-1.5">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="w-2.5 h-1.5 rounded-[2px] bg-white/[0.06]" />
        ))}
      </div>

      {/* Diagonal accent stripe */}
      <div
        className="absolute top-8 -right-4 w-24 h-px rotate-45 origin-left"
        style={{ background: `hsl(${hue} 60% 40% / 0.2)` }}
      />

      {/* Title */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 gap-1">
        <p
          className="text-[11px] font-bold text-white/20 text-center leading-tight tracking-wide"
          style={{ fontFamily: "var(--font-geist-mono)" }}
        >
          {title}
        </p>
      </div>
    </div>
  )
}

export function PosterMarquee() {
  const [posters, setPosters] = useState<readonly PosterData[]>([])

  useEffect(() => {
    fetch("/api/movies/posters")
      .then((r) => r.json())
      .then((data) => {
        if (data.posters?.length > 0) {
          setPosters(data.posters)
        }
      })
      .catch(() => {})
  }, [])

  const hasPosters = posters.length >= 6

  // Split real posters or use placeholders
  const row1Items = hasPosters
    ? posters.slice(0, Math.ceil(posters.length / 2))
    : FILM_TITLES.slice(0, 12)
  const row2Items = hasPosters
    ? posters.slice(Math.ceil(posters.length / 2))
    : FILM_TITLES.slice(12, 24)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5, delay: 0.3 }}
      className="absolute inset-0 overflow-hidden poster-vignette pointer-events-none"
      aria-hidden="true"
    >
      {/* Darkening overlay */}
      <div className="absolute inset-0 bg-[var(--background)]/20 z-10" />

      <div className="flex flex-col gap-3 pt-6 opacity-50 marquee-perspective">
        {/* Row 1 — back layer (parallax depth, blurred) */}
        <div className="marquee-row marquee-left marquee-row-back">
          {[...row1Items, ...row1Items].map((item, i) =>
            hasPosters ? (
              <PosterCard key={`r1-${(item as PosterData).id}-${i}`} poster={item as PosterData} />
            ) : (
              <PlaceholderCard key={`r1-${i}`} title={item as string} index={i} />
            )
          )}
        </div>

        {/* Row 2 — front layer (sharp, closer) */}
        <div className="marquee-row marquee-right marquee-row-front">
          {[...row2Items, ...row2Items].map((item, i) =>
            hasPosters ? (
              <PosterCard key={`r2-${(item as PosterData).id}-${i}`} poster={item as PosterData} />
            ) : (
              <PlaceholderCard key={`r2-${i}`} title={item as string} index={i + 12} />
            )
          )}
        </div>
      </div>
    </motion.div>
  )
}
