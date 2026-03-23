import type { Rarity } from "@/types"

export interface TraitOption {
  readonly id: string
  readonly name: string
  readonly cssClass: string
  readonly rarityMin: Rarity
}

const RARITY_ORDER: Record<Rarity, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
}

export function isTraitAvailable(trait: TraitOption, rarity: Rarity): boolean {
  return RARITY_ORDER[rarity] >= RARITY_ORDER[trait.rarityMin]
}

export const BACKGROUNDS: TraitOption[] = [
  { id: "solid", name: "Uni", cssClass: "bg-solid", rarityMin: "common" },
  { id: "geometric", name: "Géométrique", cssClass: "bg-geometric", rarityMin: "common" },
  { id: "noise", name: "Bruit", cssClass: "bg-noise", rarityMin: "common" },
  { id: "gradient", name: "Dégradé", cssClass: "bg-gradient", rarityMin: "common" },
  { id: "waves", name: "Vagues", cssClass: "bg-waves", rarityMin: "uncommon" },
  { id: "stars", name: "Étoiles", cssClass: "bg-stars", rarityMin: "uncommon" },
  { id: "art-deco", name: "Art Déco", cssClass: "bg-art-deco", rarityMin: "rare" },
  { id: "circuit", name: "Circuit", cssClass: "bg-circuit", rarityMin: "rare" },
  { id: "marble", name: "Marbre", cssClass: "bg-marble", rarityMin: "rare" },
  { id: "nebula", name: "Nébuleuse", cssClass: "bg-nebula", rarityMin: "epic" },
  { id: "fire", name: "Feu", cssClass: "bg-fire", rarityMin: "epic" },
  { id: "holographic-bg", name: "Holographique", cssClass: "bg-holo", rarityMin: "legendary" },
]

export const BORDERS: TraitOption[] = [
  { id: "thin-white", name: "Fine blanche", cssClass: "border-thin-white", rarityMin: "common" },
  { id: "thin-dark", name: "Fine sombre", cssClass: "border-thin-dark", rarityMin: "common" },
  { id: "colored", name: "Colorée", cssClass: "border-colored", rarityMin: "uncommon" },
  { id: "brushed-metal", name: "Métal brossé", cssClass: "border-brushed", rarityMin: "uncommon" },
  { id: "gold-classic", name: "Or classique", cssClass: "border-gold", rarityMin: "rare" },
  { id: "neon", name: "Néon", cssClass: "border-neon", rarityMin: "rare" },
  { id: "crystal", name: "Cristal", cssClass: "border-crystal", rarityMin: "epic" },
  { id: "fire-border", name: "Feu", cssClass: "border-fire", rarityMin: "epic" },
  { id: "ice-border", name: "Glace", cssClass: "border-ice", rarityMin: "legendary" },
]

export const HOLO_EFFECTS: TraitOption[] = [
  { id: "none", name: "Aucun", cssClass: "holo-none", rarityMin: "common" },
  { id: "shimmer-subtle", name: "Reflet subtil", cssClass: "holo-shimmer", rarityMin: "uncommon" },
  { id: "rainbow-diagonal", name: "Arc-en-ciel", cssClass: "holo-rainbow", rarityMin: "rare" },
  { id: "radial-glow", name: "Halo radial", cssClass: "holo-radial", rarityMin: "rare" },
  { id: "sparkle", name: "Étincelles", cssClass: "holo-sparkle", rarityMin: "epic" },
  { id: "prism", name: "Prisme", cssClass: "holo-prism", rarityMin: "epic" },
  { id: "aurora", name: "Aurore", cssClass: "holo-aurora", rarityMin: "legendary" },
]

export const TEXTURES: TraitOption[] = [
  { id: "smooth", name: "Lisse", cssClass: "tex-smooth", rarityMin: "common" },
  { id: "paper", name: "Papier", cssClass: "tex-paper", rarityMin: "common" },
  { id: "linen", name: "Lin", cssClass: "tex-linen", rarityMin: "common" },
  { id: "canvas", name: "Toile", cssClass: "tex-canvas", rarityMin: "uncommon" },
  { id: "silk", name: "Soie", cssClass: "tex-silk", rarityMin: "uncommon" },
  { id: "brushed", name: "Brossé", cssClass: "tex-brushed", rarityMin: "rare" },
  { id: "glass", name: "Verre", cssClass: "tex-glass", rarityMin: "epic" },
  { id: "mirror", name: "Miroir", cssClass: "tex-mirror", rarityMin: "legendary" },
]

export const ACCENTS: TraitOption[] = [
  { id: "white", name: "Blanc", cssClass: "accent-white", rarityMin: "common" },
  { id: "silver", name: "Argent", cssClass: "accent-silver", rarityMin: "common" },
  { id: "amber", name: "Ambre", cssClass: "accent-amber", rarityMin: "common" },
  { id: "crimson", name: "Cramoisi", cssClass: "accent-crimson", rarityMin: "uncommon" },
  { id: "emerald", name: "Émeraude", cssClass: "accent-emerald", rarityMin: "uncommon" },
  { id: "sapphire", name: "Saphir", cssClass: "accent-sapphire", rarityMin: "rare" },
  { id: "gold", name: "Or", cssClass: "accent-gold", rarityMin: "rare" },
  { id: "platinum", name: "Platine", cssClass: "accent-platinum", rarityMin: "epic" },
  { id: "prismatic", name: "Prismatique", cssClass: "accent-prismatic", rarityMin: "epic" },
  { id: "cosmic", name: "Cosmique", cssClass: "accent-cosmic", rarityMin: "legendary" },
]

export const TYPOGRAPHIES: TraitOption[] = [
  { id: "sans", name: "Sans-serif", cssClass: "typo-sans", rarityMin: "common" },
  { id: "serif", name: "Serif", cssClass: "typo-serif", rarityMin: "common" },
  { id: "mono", name: "Monospace", cssClass: "typo-mono", rarityMin: "uncommon" },
  { id: "elegant", name: "Élégant", cssClass: "typo-elegant", rarityMin: "rare" },
  { id: "cinematic", name: "Cinématique", cssClass: "typo-cinematic", rarityMin: "legendary" },
]
