/**
 * Turns the prepared SQL corrections into src/data/text-corrections.json, which the site
 * applies when it reads a film (src/lib/text-corrections.ts).
 *
 * Usage: npx tsx scripts/eval/corrections-to-json.ts
 */
import { readFileSync, writeFileSync } from "node:fs"
import { parseCorrections } from "../../src/lib/text-corrections"

const SOURCES = ["supabase/corrections-textes-ia.sql", "supabase/corrections-prix.sql"]
const corrections = SOURCES.flatMap((file) => parseCorrections(readFileSync(file, "utf8")))
writeFileSync("src/data/text-corrections.json", `${JSON.stringify(corrections, null, 2)}\n`)
console.log(`${corrections.length} corrections`)
