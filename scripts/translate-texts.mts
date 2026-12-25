/**
 * Translates the French texts of the site into English, with Gemini on Vertex AI, into
 * src/data/english/*.json. Reads the public tables only; writes nothing to the database.
 * Texts already translated are skipped, so an interrupted run can be started again.
 *
 * Usage: npx tsx --env-file=.env.local scripts/translate-texts.mts [--dry] [--limit=20]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createClient } from "@supabase/supabase-js"
import { withAccents } from "../src/lib/accents"
import { completeVertex, getVertexConfig, parseJsonAnswer } from "../src/lib/ai/vertex"
import { textKey, type TextGroup } from "../src/lib/english"
import { withoutOpeningCheer } from "../src/lib/movements"
import { correctedFilm } from "../src/lib/text-corrections"
import { translationProblem } from "../src/lib/translation-check"

const OUT = "src/data/english"
const BATCH_CHARS = 4500
const CONCURRENCY = 6
const ATTEMPTS = 3

/** Texts translated together, and what they are about. */
interface Entry {
  readonly group: TextGroup
  readonly about: string
  readonly texts: readonly string[]
}

type Row = Record<string, unknown>

/** Every text of a value, whatever lists and objects it is made of. */
function textsIn(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [value] : []
  if (value && typeof value === "object") return Object.values(value).flatMap(textsIn)
  return []
}

const pick = (row: Row, ...fields: string[]) => fields.flatMap((field) => textsIn(row[field]))
const accented = (texts: readonly string[]) => texts.map((text) => withAccents(text))

async function readEntries(): Promise<Entry[]> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  const table = async (name: string): Promise<Row[]> => {
    const { data, error } = await supabase.from(name).select("*").order("id")
    if (error) throw error
    return data
  }

  const films = (await table("movies")).map((row) => correctedFilm(row as Row & { id: string }))
  const title = new Map(films.map((film) => [film.id, `${film.title} (${film.year})`]))
  const journeys = new Map((await table("journeys")).map((row) => [row.id, row]))

  return [
    ...films.map((film): Entry => ({
      group: "films",
      about: `the film "${film.title}" (${film.year}) by ${film.director}`,
      texts: [
        ...pick(film, "cultural_note", "anecdotes_pre", "anecdotes_post", "analysis", "influences"),
        // director_context and movement_context are not shown anywhere.
        ...pick((film.pre_watch_context ?? {}) as Row, "historical_context", "what_to_look_for", "viewing_tips", "fun_fact"),
      ],
    })),
    ...(await table("film_connections")).map((row): Entry => ({
      group: "films",
      about: `the link between "${title.get(row.source_movie_id as string)}" and "${title.get(row.target_movie_id as string)}"`,
      texts: pick(row, "description"),
    })),
    ...(await table("directors")).map((row): Entry => ({
      group: "directors",
      about: `the film director ${row.name}`,
      texts: pick(
        row, "biography", "visual_style", "signature_techniques", "recurring_themes", "quote",
        "awards", "key_collaborators", "influences", "influenced"
      ),
    })),
    ...(await table("movements")).map((row): Entry => ({
      group: "learn",
      about: `the film movement "${row.name}"`,
      texts: [
        withoutOpeningCheer(row.description as string),
        ...pick(row, "key_characteristics", "historical_context", "cultural_impact", "key_directors", "influenced_by", "influenced"),
      ],
    })),
    ...(await table("glossary")).map((row): Entry => ({
      group: "learn",
      about: `the film term "${row.term}" (in French: "${row.term_fr}")`,
      texts: pick(row, "definition", "example_description"),
    })),
    ...[...journeys.values()].map((row): Entry => ({
      group: "learn",
      about: `"${row.title}", a list of films to watch in order`,
      texts: accented(pick(row, "description")),
    })),
    ...(await table("journey_steps")).map((row): Entry => ({
      group: "learn",
      about: `"${title.get(row.movie_id as string)}", a step of the journey "${journeys.get(row.journey_id)?.title}"`,
      texts: accented(pick(row, "intro_text", "transition_text")),
    })),
    ...(await table("challenges")).map((row): Entry => ({
      group: "learn",
      about: `"${row.title}", a list of films around a theme`,
      texts: accented(pick(row, "description")),
    })),
    ...(await table("daily_facts")).map((row): Entry => ({
      group: "learn",
      about: `a fact about ${[row.related_director, title.get(row.related_movie_id as string)].filter(Boolean).join(", ") || "cinema"}, dated ${row.day}/${row.month}`,
      texts: pick(row, "fact_text", "source"),
    })),
  ]
}

const INSTRUCTIONS = `You translate short notes about cinema from French into American English, for a website read by film lovers.

- Say exactly what the French says: add nothing, remove nothing, correct nothing, keep every date, number and name.
- Write natural, plain English, not word-for-word French. Vary the sentence structure where the French is heavy.
- Film titles: use the title the film is released under in English-speaking countries (« Les Sept Samouraïs » is Seven Samurai). Keep the French title only for films known by it in English (La Haine, Amélie).
- Awards and festivals: use their English names (Lion d'Or is Golden Lion, Ours d'Or is Golden Bear; Palme d'Or stays Palme d'Or; Prix du Jury at Cannes is Jury Prize).
- A person's name alone stays as it is, in its usual English spelling; translate what is in parentheses.
- Put titles in double quotes only where the French quotes them. No Markdown, no em dash.
- A text that is already in English is returned unchanged.

You receive a JSON object: "about" says what the texts are about, "texts" is a list. Answer with a JSON array of strings only: the translations, same number, same order.`

async function translate(about: string, texts: readonly string[]): Promise<{ english: string[]; problems: string[] }> {
  const config = getVertexConfig()
  if (!config) throw new Error("VERTEX_API_KEY and VERTEX_PROJECT are needed")
  let best: { english: string[]; problems: string[] } | null = null
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    calls++
    const answer = await completeVertex(
      config,
      [
        { role: "system", content: INSTRUCTIONS },
        { role: "user", content: JSON.stringify({ about, texts }) },
      ],
      { maxTokens: 8000, temperature: attempt * 0.3 }
    )
    let english: unknown
    try {
      english = answer && parseJsonAnswer<unknown>(answer)
    } catch {
      continue
    }
    if (!Array.isArray(english) || english.length !== texts.length || !english.every((t) => typeof t === "string" && t.trim())) continue
    const problems = texts.flatMap((french, i) => {
      const problem = translationProblem(french, english[i])
      return problem ? [`${problem}\n    fr: ${french}\n    en: ${english[i]}`] : []
    })
    if (!best || problems.length < best.problems.length) best = { english, problems }
    if (problems.length === 0) break
  }
  if (!best) throw new Error(`no usable answer for ${about}`)
  return best
}

let calls = 0
const files = new Map<TextGroup, Record<string, string>>()
const pathOf = (group: TextGroup) => `${OUT}/${group}.json`
mkdirSync(OUT, { recursive: true })
for (const group of ["films", "directors", "learn"] as const) {
  files.set(group, existsSync(pathOf(group)) ? JSON.parse(readFileSync(pathOf(group), "utf8")) : {})
}

function save(wanted: ReadonlyMap<TextGroup, ReadonlySet<string>>) {
  for (const [group, translations] of files) {
    // Sorted, and without the translations of texts that no longer exist: small diffs.
    const kept = Object.entries(translations).filter(([key]) => wanted.get(group)?.has(key)).sort(([a], [b]) => (a < b ? -1 : 1))
    writeFileSync(pathOf(group), `${JSON.stringify(Object.fromEntries(kept), null, 1)}\n`)
  }
}

const entries = await readEntries()
const wanted = new Map([...files.keys()].map((group) => [
  group,
  new Set(entries.filter((e) => e.group === group).flatMap((e) => e.texts.map(textKey))),
]))

// One request per subject, or several small subjects together.
const queued = new Set<string>()
const batches: { group: TextGroup; about: string[]; texts: string[]; size: number }[] = []
for (const { group, about, texts } of entries) {
  const fresh = [...new Set(texts)].filter((text) => {
    const id = `${group}/${textKey(text)}`
    if (files.get(group)![textKey(text)] || queued.has(id)) return false
    queued.add(id)
    return true
  })
  if (fresh.length === 0) continue
  const size = fresh.join("").length
  const last = batches.at(-1)
  if (last && last.group === group && last.size + size <= BATCH_CHARS) {
    last.about.push(about)
    last.texts.push(...fresh)
    last.size += size
  } else batches.push({ group, about: [about], texts: fresh, size })
}
console.log(`${batches.length} requests, ${batches.reduce((n, b) => n + b.size, 0)} characters to translate`)
if (process.argv.includes("--dry")) process.exit()
const limit = Number(/--limit=(\d+)/.exec(process.argv.join(" "))?.[1] ?? Infinity)
batches.splice(limit)

const doubtful: string[] = []
let next = 0
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (next < batches.length) {
      const { group, about, texts } = batches[next++]
      try {
        const { english, problems } = await translate(about.join("; "), texts)
        texts.forEach((french, i) => (files.get(group)![textKey(french)] = english[i].trim()))
        doubtful.push(...problems)
      } catch (error) {
        console.error(String(error))
      }
      if (next % 20 === 0) {
        save(wanted)
        console.log(`${next}/${batches.length}`)
      }
    }
  })
)
save(wanted)

const missing = [...wanted].reduce((n, [group, keys]) => n + [...keys].filter((key) => !files.get(group)![key]).length, 0)
console.log(`${calls} calls, ${missing} texts still missing, ${doubtful.length} to read again:`)
for (const line of doubtful) console.log(`- ${line}`)
