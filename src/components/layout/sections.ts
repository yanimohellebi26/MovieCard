export interface SectionLink {
  readonly href: string
  readonly label: string
}

export const LEARN_LINKS: readonly SectionLink[] = [
  { href: "/movements", label: "Mouvements" },
  { href: "/directors", label: "Réalisateurs" },
  { href: "/journeys", label: "Parcours" },
  { href: "/glossary", label: "Glossaire" },
  { href: "/timeline", label: "Frise" },
  { href: "/challenges", label: "Défis" },
  { href: "/today", label: "Aujourd'hui" },
]

export const COLLECTION_LINKS: readonly SectionLink[] = [
  { href: "/collection", label: "Mes cartes" },
  { href: "/progress", label: "Ma progression" },
  { href: "/recap", label: "Mon année" },
]
