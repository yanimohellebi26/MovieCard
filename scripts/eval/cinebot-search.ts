/**
 * Recall@5 of the CineBot retrieval on 50 annotated questions (cinebot-questions.json).
 *
 *   node scripts/eval/export-catalog.mjs catalog.json
 *   node scripts/eval/cinebot-search.ts catalog.json            # needs Node >= 22.18
 *
 * The embedding variants use the vectors precomputed by scripts/eval/build-embeddings.ts.
 * No network call here.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { buildFilmIndex, fuseRankings, searchFilms, type SearchableFilm } from "../../src/lib/rag/search.ts"
import { decodeVector, rankByVector } from "../../src/lib/rag/vectors.ts"

interface Film extends SearchableFilm { readonly id: string; readonly created_at: string }
interface Where {
  director?: string; cast?: string; country?: string[]; notCountry?: string
  genre?: string; decade?: number; movement?: string; language?: string
}
interface Question { id: number; type: string; q: string; titles?: string[]; where?: Where }

const here = new URL(".", import.meta.url)
const read = <T,>(url: URL | string): T => JSON.parse(readFileSync(url, "utf8")) as T
const films = read<Film[]>(process.argv[2] ?? "catalog.json")
const questions = read<Question[]>(new URL("cinebot-questions.json", here))

const matches = (f: Film, w: Where) =>
  (!w.director || f.director === w.director) &&
  (!w.cast || (f.main_cast ?? []).some((c) => c.startsWith(w.cast!))) &&
  (!w.country || w.country.some((c) => f.country.includes(c))) &&
  (!w.notCountry || !f.country.includes(w.notCountry)) &&
  (!w.genre || f.genre.includes(w.genre)) &&
  (!w.decade || Math.floor(f.year / 10) * 10 === w.decade) &&
  (!w.movement || f.movement === w.movement) &&
  (!w.language || f.language === w.language)

// ── Previous version, frozen (src/lib/rag/chat.ts at 55269d9) ──────────────
// Postgres returned rows in no guaranteed order; insertion order is used here.
const OLD_STOP = new Set(("the a an and or but in on at to for of with by from is are was were be been being have has had do does did " +
  "will would could should may might can i me my you your he she it we they this that these those what which who how not no more most very just about " +
  "film films movie movies watch watched seen tell recommend know think like").split(" "))
const inserted = [...films].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
function previous(q: string): Film[] {
  const term = q.toLowerCase().replace(/[^\w\s'-]/g, "").split(/\s+/).filter((w) => w.length > 2 && !OLD_STOP.has(w))[0]
  const hits = term
    ? inserted.filter((f) => [f.title, f.director, f.synopsis ?? ""].some((v) => v.toLowerCase().includes(term))).slice(0, 5)
    : []
  return hits.length > 0 ? hits : inserted.slice(0, 5)
}

const index = buildFilmIndex(films)
const lexical = (q: string, limit = 5) => searchFilms(index, q, { limit }).map((r) => r.film)

const variants: Record<string, (q: string) => Film[]> = { previous, lexical: (q) => lexical(q) }

const filmVectorsUrl = new URL("../../src/data/film-embeddings.json", here)
const questionVectorsUrl = new URL("cinebot-question-embeddings.json", here)
if (existsSync(filmVectorsUrl) && existsSync(questionVectorsUrl)) {
  const decode = (vectors: Record<string, string>) => new Map(Object.entries(vectors).map(([k, v]) => [k, decodeVector(v)]))
  const filmVectors = decode(read<{ films: Record<string, string> }>(filmVectorsUrl).films)
  const questionVectors = decode(read<{ questions: Record<string, string> }>(questionVectorsUrl).questions)
  const byVector = (q: string, limit: number) => rankByVector(films, filmVectors, questionVectors.get(q)!, limit)
  variants.embeddings = (q) => byVector(q, 5)
  variants.hybrid = (q) => fuseRankings([lexical(q, 50), byVector(q, 50)], 5)
}

const names = Object.keys(variants)
const rows = questions.map((question) => {
  const relevant = new Set(films.filter((f) => (question.titles ? question.titles.includes(f.title) : matches(f, question.where!))).map((f) => f.id))
  if (relevant.size === 0) throw new Error(`Question ${question.id} has no relevant film`)
  const found = Object.fromEntries(names.map((n) => [n, variants[n](question.q)]))
  const recall = Object.fromEntries(names.map((n) => [n, found[n].filter((f) => relevant.has(f.id)).length / Math.min(5, relevant.size)]))
  return { question, relevant: relevant.size, found, recall }
})

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length
const types = [...new Set(questions.map((q) => q.type))]
const table = [
  `| Type | n | ${names.join(" | ")} |`,
  `|---|---|${names.map(() => "---|").join("")}`,
  ...[...types, "all"].map((t) => {
    const subset = rows.filter((r) => t === "all" || r.question.type === t)
    return `| ${t} | ${subset.length} | ${names.map((n) => mean(subset.map((r) => r.recall[n])).toFixed(2)).join(" | ")} |`
  }),
].join("\n")
const detail = [
  `| # | Question | Relevant | ${names.join(" | ")} |`,
  `|---|---|---|${names.map(() => "---|").join("")}`,
  ...rows.map((r) => `| ${r.question.id} | ${r.question.q} | ${r.relevant} | ${names.map((n) => r.recall[n].toFixed(2)).join(" | ")} |`),
].join("\n")

console.log(table)
for (const r of rows) {
  const last = names[names.length - 1]
  if (r.recall.lexical < 1 || r.recall[last] < 1) {
    console.log(`#${r.question.id} ${r.question.q} [${r.relevant}]`, Object.fromEntries(names.slice(1).map((n) => [n, `${r.recall[n].toFixed(2)} ${r.found[n].map((f) => f.title).join(" / ")}`])))
  }
}
if (process.argv[3]) writeFileSync(process.argv[3], `${table}\n\n${detail}\n`)
