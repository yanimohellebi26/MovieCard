import type { Translate } from "@/lib/i18n"

export interface SectionLink {
  readonly href: string
  readonly label: string
}

export interface Section {
  readonly label: string
  readonly links: readonly SectionLink[]
}

export function sections(t: Translate): Readonly<Record<"learn" | "collection" | "example", Section>> {
  return {
    learn: {
      label: t("Apprendre", "Learn"),
      links: [
        { href: "/movements", label: t("Mouvements", "Movements") },
        { href: "/directors", label: t("Réalisateurs", "Directors") },
        { href: "/journeys", label: t("Parcours", "Journeys") },
        { href: "/glossary", label: t("Glossaire", "Glossary") },
        { href: "/timeline", label: t("Frise", "Timeline") },
        { href: "/challenges", label: t("Défis", "Challenges") },
        { href: "/today", label: t("Aujourd'hui", "Today") },
      ],
    },
    collection: {
      label: t("Ma collection", "My collection"),
      links: [
        { href: "/collection", label: t("Mes cartes", "My cards") },
        { href: "/progress", label: t("Ma progression", "My progress") },
        { href: "/recap", label: t("Mon année", "My year") },
      ],
    },
    example: {
      label: t("Collection d'exemple", "Example collection"),
      links: [
        { href: "/example", label: t("Cartes", "Cards") },
        { href: "/example/progress", label: t("Progression", "Progress") },
        { href: "/example/recap", label: t("Année", "Year") },
      ],
    },
  }
}
