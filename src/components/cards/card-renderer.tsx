"use client"

import { Clapperboard, Star } from "lucide-react"
import type { Movie, Rarity } from "@/types"
import type { CardPalette } from "@/lib/card-engine/palettes"
import { RARITY_COLORS } from "@/lib/card-engine/constants"
import { countryLabel, genreLabel, joinLabels } from "@/lib/labels"
import { CardRarityBadge } from "./card-rarity-badge"
import { CardEffects } from "./card-effects"

interface CardRendererProps {
  readonly movie: Movie
  readonly rarity: Rarity
  readonly palette: CardPalette
  readonly serialNumber: number
  readonly userRating: number
  readonly traits: {
    readonly background: string
    readonly border: string
    readonly holo_effect: string
    readonly texture: string
    readonly accent: string
    readonly typography: string
  }
  readonly mode?: "preview" | "full" | "export"
  readonly className?: string
}

export function CardRenderer({
  movie,
  rarity,
  palette,
  serialNumber,
  userRating,
  traits,
  mode = "preview",
  className = "",
}: CardRendererProps) {
  const isInteractive = mode === "full"
  const scale = mode === "preview" ? "w-[175px]" : mode === "full" ? "w-[350px]" : "w-[350px]"
  const rarityColor = RARITY_COLORS[rarity]

  return (
    <CardEffects
      rarity={rarity}
      interactive={isInteractive}
      className={`${scale} ${className}`}
    >
      <div
        className="relative aspect-[5/7] rounded-xl overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
          border: `2px solid ${rarityColor}40`,
          boxShadow: rarity === "legendary"
            ? `0 0 20px ${rarityColor}30, 0 0 40px ${rarityColor}15`
            : rarity === "epic"
              ? `0 0 15px ${rarityColor}25`
              : undefined,
        }}
      >
        {/* Background pattern overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: getBackgroundPattern(traits.background, palette),
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-3">
          {/* Top: Rarity badge */}
          <div className="flex justify-between items-start mb-2">
            <CardRarityBadge rarity={rarity} size={mode === "preview" ? "sm" : "md"} />
            {movie.imdb_rating && (
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded"
                style={{ backgroundColor: `${rarityColor}30`, color: rarityColor }}
              >
                <Star className="w-3 h-3 fill-current inline-block mr-0.5" /> {movie.imdb_rating}
              </span>
            )}
          </div>

          {/* Poster */}
          <div className="flex-1 relative rounded-lg overflow-hidden mb-2">
            {movie.poster_url ? (
              <img
                src={movie.poster_url}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ backgroundColor: palette.tertiary }}
              >
                <Clapperboard className={mode === "preview" ? "w-8 h-8" : "w-12 h-12"} style={{ color: palette.accent }} />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-0.5">
            <h3
              className={`font-bold text-white leading-tight truncate ${
                mode === "preview" ? "text-xs" : "text-sm"
              }`}
            >
              {movie.title}
            </h3>

            <p
              className={`text-white/70 truncate ${
                mode === "preview" ? "text-[10px]" : "text-xs"
              }`}
            >
              {movie.director} · {movie.year}
            </p>

            {mode !== "preview" && (
              <p className="text-[10px] text-white/50 truncate">
                {joinLabels(movie.genre.slice(0, 2), genreLabel)} · {countryLabel(movie.country[0])}
              </p>
            )}

            {/* Bottom row: rating + serial */}
            <div className="flex justify-between items-center pt-1">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: Math.min(userRating, 10) }, (_, i) => (
                  <span
                    key={i}
                    className={mode === "preview" ? "text-[8px]" : "text-[10px]"}
                    style={{ color: palette.accent }}
                  >
                    <Star className="w-2.5 h-2.5 fill-current" />
                  </span>
                ))}
              </div>
              <span
                className={`font-mono text-white/40 ${
                  mode === "preview" ? "text-[8px]" : "text-[10px]"
                }`}
              >
                #{String(serialNumber).padStart(4, "0")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CardEffects>
  )
}

function getBackgroundPattern(
  background: string,
  palette: CardPalette
): string {
  switch (background) {
    case "geometric":
      return `repeating-linear-gradient(45deg, ${palette.tertiary}20 0, ${palette.tertiary}20 10px, transparent 10px, transparent 20px)`
    case "noise":
      return `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.3'/%3E%3C/svg%3E")`
    case "gradient":
      return `linear-gradient(180deg, ${palette.primary}40, ${palette.secondary}40)`
    case "waves":
      return `repeating-radial-gradient(circle at 50% 50%, transparent 0, ${palette.tertiary}15 10px, transparent 20px)`
    case "stars":
      return `radial-gradient(circle, ${palette.accent}30 1px, transparent 1px)`
    default:
      return "none"
  }
}
