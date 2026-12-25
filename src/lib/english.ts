import { createHash } from "node:crypto"
import type { Lang } from "@/lib/i18n"

/**
 * The long texts are stored in French. Their English versions are versioned files, written by
 * scripts/translate-texts.ts and keyed by the French text: when a text changes in the
 * database, its old translation is no longer found and the French is shown, marked as French.
 */
export type TextGroup = "films" | "directors" | "learn"

type Translations = Readonly<Record<string, string>>

const FILES: Readonly<Record<TextGroup, () => Promise<{ default: Translations }>>> = {
  films: () => import("@/data/english/films.json"),
  directors: () => import("@/data/english/directors.json"),
  learn: () => import("@/data/english/learn.json"),
}

/** In hexadecimal: in base64, some keys look like passwords to the scanner that guards every push. */
export const textKey = (french: string): string => createHash("sha256").update(french).digest("hex").slice(0, 12)

/** A text and the language it is in, ready to spread on an element: `<p {...read(text)} />`. */
export interface ReadText {
  readonly lang: Lang
  readonly children: string
}

export type ReadFrench = (french: string) => ReadText

/** The model that wrote the texts sometimes put **words** in bold: the pages show plain text. */
const withoutMarkdown = (text: string): string => text.replace(/\*+([^*\n]+)\*+/g, "$1")

export function frenchReader(translations: Translations | null): ReadFrench {
  return (french) => {
    const english = translations?.[textKey(french)]
    return { lang: english ? "en" : "fr", children: withoutMarkdown(english ?? french) }
  }
}

/** Reads the French texts of a group in the language of the page. */
export async function getReader(group: TextGroup, lang: Lang): Promise<ReadFrench> {
  return frenchReader(lang === "en" ? (await FILES[group]()).default : null)
}
