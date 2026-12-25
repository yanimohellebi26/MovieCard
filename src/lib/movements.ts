import type { Lang } from "@/lib/i18n"

/**
 * `movies.movement` holds an English name ("Nouvelle Vague"), while the `movements` table,
 * its pages and the badges are keyed by slug ("nouvelle-vague"). This is the only place
 * that knows both.
 */
const SLUG_BY_NAME: Readonly<Record<string, string>> = {
  "Czech New Wave": "czech-new-wave",
  "Dogme 95": "dogme-95",
  "Film Noir": "film-noir",
  "German Expressionism": "german-expressionism",
  "Indian Parallel Cinema": "indian-parallel-cinema",
  "Iranian New Wave": "iranian-new-wave",
  "Japanese Golden Age": "japanese-golden-age",
  "Neorealism": "neorealism",
  "New German Cinema": "new-german-cinema",
  "New Hollywood": "new-hollywood",
  "Nouvelle Vague": "nouvelle-vague",
  "Romanian New Wave": "romanian-new-wave",
  "Soviet Montage": "soviet-montage",
}

/** French names of the 22 movements of the `movements` table. */
export const MOVEMENT_LABELS: Readonly<Record<string, string>> = {
  "silent-era": "Cinéma muet",
  "german-expressionism": "Expressionnisme allemand",
  "soviet-montage": "Montage soviétique",
  "classic-hollywood": "Hollywood classique",
  "film-noir": "Film noir",
  "neorealism": "Néoréalisme italien",
  "japanese-golden-age": "Âge d'or japonais",
  "indian-parallel-cinema": "Cinéma parallèle indien",
  "british-new-wave": "Free Cinema britannique",
  "nouvelle-vague": "Nouvelle Vague",
  "third-cinema": "Tiers-Cinéma",
  "african-cinema": "Cinéma africain",
  "iranian-new-wave": "Nouvelle vague iranienne",
  "new-german-cinema": "Nouveau cinéma allemand",
  "czech-new-wave": "Nouvelle vague tchèque",
  "new-hollywood": "Nouvel Hollywood",
  "australian-new-wave": "Nouvelle vague australienne",
  "hong-kong-new-wave": "Nouvelle vague hongkongaise",
  "taiwanese-new-cinema": "Nouveau cinéma taïwanais",
  "dogme-95": "Dogme 95",
  "korean-new-wave": "Nouvelle vague coréenne",
  "romanian-new-wave": "Nouvelle vague roumaine",
}

/** English names of the same movements. */
export const MOVEMENT_LABELS_EN: Readonly<Record<string, string>> = {
  "silent-era": "Silent era",
  "german-expressionism": "German Expressionism",
  "soviet-montage": "Soviet montage",
  "classic-hollywood": "Classical Hollywood",
  "film-noir": "Film noir",
  "neorealism": "Italian neorealism",
  "japanese-golden-age": "Japanese golden age",
  "indian-parallel-cinema": "Indian parallel cinema",
  "british-new-wave": "British New Wave",
  "nouvelle-vague": "French New Wave",
  "third-cinema": "Third Cinema",
  "african-cinema": "African cinema",
  "iranian-new-wave": "Iranian New Wave",
  "new-german-cinema": "New German Cinema",
  "czech-new-wave": "Czech New Wave",
  "new-hollywood": "New Hollywood",
  "australian-new-wave": "Australian New Wave",
  "hong-kong-new-wave": "Hong Kong New Wave",
  "taiwanese-new-cinema": "Taiwanese New Cinema",
  "dogme-95": "Dogme 95",
  "korean-new-wave": "Korean New Wave",
  "romanian-new-wave": "Romanian New Wave",
}

/** Slug of a movement given by a film (name or slug), or null when it has no page. */
export function movementSlug(value: string | null | undefined): string | null {
  if (!value) return null
  if (value in MOVEMENT_LABELS) return value
  return SLUG_BY_NAME[value] ?? null
}

/** Every value of `movies.movement` that means this movement, for a database filter. */
export function movementNames(slug: string): string[] {
  return [slug, ...Object.keys(SLUG_BY_NAME).filter((name) => SLUG_BY_NAME[name] === slug)]
}

export function movementLabel(value: string, lang: Lang): string {
  return (lang === "fr" ? MOVEMENT_LABELS : MOVEMENT_LABELS_EN)[movementSlug(value) ?? ""] ?? value
}

/**
 * The generated descriptions open with a cheer ("Ah, le Cinéma Muet ! Une période…").
 * Drops that first sentence, which carries no information, and the Markdown asterisks
 * around film titles.
 */
export function withoutOpeningCheer(text: string): string {
  const cheer = /^(?:Ah,|Mes chers|Plongeons)[^.!?]*!\s+/.exec(text)
  return (cheer ? text.slice(cheer[0].length) : text).replace(/\*+([^*\n]+)\*+/g, "$1")
}
