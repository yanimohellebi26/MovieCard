import accents from "@/data/accents.json"

const ACCENTS: Readonly<Record<string, string>> = accents

/**
 * Journeys, their steps and the challenges were seeded without accents. Gives the accented
 * text back, or the text unchanged once the database is corrected
 * (supabase/corrections-accents.sql).
 */
export const withAccents = <T extends string | null>(text: T): T => (text && (ACCENTS[text] as T)) || text
