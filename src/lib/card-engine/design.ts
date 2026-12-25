import type { Lang } from "@/lib/i18n"
import type { Rarity } from "@/types"
import { mulberry32 } from "./prng"

/**
 * A card is a lobby card: a horizontal print with white margins, the title and the number of
 * the film printed in the bottom margin. The rarity decides how it was printed; the seed
 * decides the composition, the paper and the ink. Text only ever sits on the paper.
 */

export type PrintProcess = "black-and-white" | "sepia" | "colour" | "hand-tinted" | "hand-tinted-brass"

export const PRINT_BY_RARITY: Readonly<Record<Rarity, PrintProcess>> = {
  common: "black-and-white",
  uncommon: "sepia",
  rare: "colour",
  epic: "hand-tinted",
  legendary: "hand-tinted-brass",
}

/** Name of the print, as written in the margin. */
export const PRINT_LABELS: Readonly<Record<Lang, Readonly<Record<Rarity, string>>>> = {
  fr: {
    common: "Noir et blanc",
    uncommon: "Sépia",
    rare: "Couleurs",
    epic: "Retouché à la main",
    legendary: "Retouché, filet laiton",
  },
  en: {
    common: "Black and white",
    uncommon: "Sepia",
    rare: "Color",
    epic: "Hand-painted",
    legendary: "Hand-painted, brass edge",
  },
}

/** Where the whole poster stands next to the still. */
export const COMPOSITIONS = ["poster-left", "poster-right", "poster-inset", "poster-centre"] as const
export type Composition = (typeof COMPOSITIONS)[number]

/** Photographic papers, from the coldest to the warmest white. */
export const PAPERS = ["#f8f8f7", "#f4f5f6", "#f6f3ec", "#f1efe9"] as const

/** Printing inks: the title, then the smaller line under it. */
export const INKS = [
  { title: "#1a1416", detail: "#5a4f52" },
  { title: "#1b1d2a", detail: "#50535f" },
  { title: "#2a1a12", detail: "#5f5046" },
] as const

/** Pale dyes used to tint a black and white photograph by hand. */
export const TINTS = ["#d79a8e", "#8fb0a4", "#d9c27e", "#93a9c4", "#c79fb0"] as const

export interface CardDesign {
  readonly print: PrintProcess
  readonly composition: Composition
  readonly paper: string
  readonly ink: string
  readonly inkDetail: string
  /** Three dyes and where each was brushed on, in % of the picture. Used by the tinted prints. */
  readonly tints: readonly { readonly colour: string; readonly x: number; readonly y: number }[]
  /** Which part of the still is kept when it is cropped, in %. */
  readonly stillFocus: number
}

const pick = <T,>(values: readonly T[], rng: () => number): T => values[Math.floor(rng() * values.length)]

/** Same seed, same card: nothing but the seed and the rarity is needed to print it again. */
export function cardDesign(seed: number, rarity: Rarity): CardDesign {
  const rng = mulberry32(seed)
  rng() // the first draw of this seed gave the rarity (see generateCardTraits)

  const composition = pick(COMPOSITIONS, rng)
  const paper = pick(PAPERS, rng)
  const ink = pick(INKS, rng)
  const firstTint = Math.floor(rng() * TINTS.length)
  const tints = [0, 1, 2].map((i) => ({
    colour: TINTS[(firstTint + i * 2) % TINTS.length],
    x: Math.round(15 + i * 35 + rng() * 10),
    y: Math.round(20 + rng() * 60),
  }))
  const stillFocus = Math.round(35 + rng() * 30)

  return {
    print: PRINT_BY_RARITY[rarity],
    composition,
    paper,
    ink: ink.title,
    inkDetail: ink.detail,
    tints,
    stillFocus,
  }
}
