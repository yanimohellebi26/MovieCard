/**
 * Fact-check of the AI-written film texts against Wikipedia (docs/evaluation-textes-ia.md).
 *
 *   node scripts/eval/export-catalog.mjs catalog.json
 *   node --env-file=.env scripts/eval/fact-check.ts catalog.json [cache-dir]
 *
 * 1. draws 40 films with a fixed seed;
 * 2. Gemini lists the checkable claims of each text (awards, dates, people, production);
 * 3. the English and French Wikipedia articles of the film, its list of accolades and the
 *    director's article are downloaded (found through the TMDB id in Wikidata);
 * 4. Gemini gives a verdict per claim with a quotation, and the script checks that the
 *    quotation really is in the articles. A verdict without a real quotation is dropped to
 *    "not_found".
 * Output: scripts/eval/fact-check-verdicts.json. Every step is cached in cache-dir.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { createHash } from "node:crypto"

const SAMPLE = 40
const SEED = 20261222
const CONCURRENCY = 10
const MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash"

interface Film {
  id: string; tmdb_id: number | null; title: string; year: number; director: string; cultural_note: string
  pre_watch_context: Record<string, string | string[]>
}
interface Claim { claim: string; type: string; field: string; quote: string }
interface Verdict { n: number; verdict: string; evidence: string; explanation: string }

const { VERTEX_API_KEY: key, VERTEX_PROJECT: project } = process.env
if (!key || !project) throw new Error("VERTEX_API_KEY and VERTEX_PROJECT are required")
const films = JSON.parse(readFileSync(process.argv[2] ?? "catalog.json", "utf8")) as Film[]
const cacheDir = process.argv[3] ?? "/tmp/moviecard-fact-check"
mkdirSync(cacheDir, { recursive: true })

async function cached<T>(name: string, make: () => Promise<T>): Promise<T> {
  const file = join(cacheDir, `${name}.json`)
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as T
  const value = await make()
  writeFileSync(file, JSON.stringify(value))
  return value
}

// mulberry32, as in the card engine; the export is sorted by id, so the draw is stable.
function draw(all: Film[]): Film[] {
  let a = SEED
  const random = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const pool = [...all]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, SAMPLE)
}

async function request(url: string, init?: RequestInit): Promise<Response> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(90_000) }).catch(() => null)
    if (res?.ok) return res
    if (res && res.status !== 429 && res.status < 500) throw new Error(`${res.status} ${url.slice(0, 120)} ${(await res.text()).slice(0, 200)}`)
    const wait = Number(res?.headers.get("retry-after")) || 3 * (attempt + 1)
    await new Promise((r) => setTimeout(r, Math.min(wait, 60) * 1000))
  }
  throw new Error(`Request failed: ${url.slice(0, 120)}`)
}

let calls = 0
let tokens = 0
async function gemini<T>(prompt: string, attempt = 1): Promise<T> {
  calls++
  const res = await request(
    `https://aiplatform.googleapis.com/v1/projects/${project}/locations/global/endpoints/openapi/chat/completions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key! },
      body: JSON.stringify({
        model: `google/${MODEL}`, temperature: 0, max_tokens: 32000, reasoning_effort: "low",
        response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }],
      }),
    }
  )
  const data = await res.json()
  tokens += data.usage?.total_tokens ?? 0
  const choice = data.choices?.[0]
  try {
    return JSON.parse(choice.message.content.replace(/^```(?:json)?\s*|\s*```$/g, "")) as T
  } catch (error) {
    // Empty or cut answer
    if (attempt < 3) return gemini<T>(prompt, attempt + 1)
    throw new Error(`No usable answer (${choice?.finish_reason})`, { cause: error })
  }
}

// ── Wikipedia ──────────────────────────────────────────────────────────────
// About ten requests in total, one at a time: anonymous clients are strictly rate limited.
const HEADERS = { "User-Agent": "fact-check-script/1.0" }
interface Source { label: string; url: string; text: string }

const cleanWikitext = (text: string) =>
  text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[\s\S]*?<\/ref>/g, "")
    .replace(/\[\[(?:File|Image|Fichier|Category|Catégorie):[^\]\n]*\]\]/g, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/\n{2,}/g, "\n")

/** Wikitext of several pages, 10 per request, redirects followed. Keyed by requested title. */
async function pages(host: string, titles: string[]): Promise<Map<string, { title: string; text: string }>> {
  const found = new Map<string, { title: string; text: string }>()
  const unique = [...new Set(titles)]
  for (let i = 0; i < unique.length; i += 10) {
    const batch = unique.slice(i, i + 10)
    const base = {
      action: "query", prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1",
      format: "json", formatversion: "2", titles: batch.join("|"),
    }
    // Large batches are cut: follow "continue" until every page has its text.
    const { renames, texts } = await cached(`pages-${host}-${createHash("sha1").update(batch.join("|")).digest("hex")}`, async () => {
      const result = { renames: [] as [string, string][], texts: {} as Record<string, string> }
      let next: Record<string, string> | undefined = {}
      while (next) {
        const answer = await (await request(`https://${host}/w/api.php`, {
          method: "POST",
          headers: { ...HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ ...base, ...next }),
        })).json()
        for (const r of [...(answer.query.normalized ?? []), ...(answer.query.redirects ?? [])]) result.renames.push([r.from, r.to])
        for (const page of answer.query.pages) if (page.revisions) result.texts[page.title] = page.revisions[0].slots.main.content
        next = answer.continue
      }
      return result
    })
    const renamed = new Map(renames)
    for (const requested of batch) {
      let title = requested
      while (renamed.has(title)) title = renamed.get(title)!
      if (texts[title]) found.set(requested, { title, text: texts[title] })
    }
  }
  return found
}

async function allSources(sample: Film[]): Promise<Map<string, Source[]>> {
  const sparql = `SELECT ?tmdb ?en ?fr ?director WHERE {
    VALUES ?tmdb { ${sample.map((f) => `"${f.tmdb_id}"`).join(" ")} }
    ?film wdt:P4947 ?tmdb .
    OPTIONAL { ?a schema:about ?film ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?en }
    OPTIONAL { ?b schema:about ?film ; schema:isPartOf <https://fr.wikipedia.org/> ; schema:name ?fr }
    OPTIONAL { ?film wdt:P57 ?d . ?c schema:about ?d ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?director }
  }`
  const { results } = await cached("sparql", async () =>
    (await request(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`, { headers: HEADERS })).json()
  )
  type Row = Record<"tmdb" | "en" | "fr" | "director", { value: string } | undefined>
  const rows = results.bindings as Row[]
  const values = (k: keyof Row) => rows.flatMap((r) => r[k]?.value ?? [])

  const en = await pages("en.wikipedia.org", [...values("en"), ...values("director")])
  const fr = await pages("fr.wikipedia.org", values("fr"))
  const accoladesOf = (title: string) => en.get(title)?.text.match(/List of (?:accolades|awards)[^|\]}\n#]*/)?.[0].trim()
  const lists = await pages("en.wikipedia.org", values("en").flatMap((t) => accoladesOf(t) ?? []))

  const source = (label: string, host: string, page: { title: string; text: string } | undefined, max: number): Source[] =>
    page ? [{ label, url: `https://${host}/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`, text: cleanWikitext(page.text).slice(0, max) }] : []
  return new Map(sample.map((film) => {
    const mine = rows.filter((r) => r.tmdb?.value === String(film.tmdb_id))
    const first = mine[0]
    const directors = [...new Set(mine.flatMap((r) => r.director?.value ?? []))].slice(0, 2)
    const list = first?.en ? accoladesOf(first.en.value) : undefined
    return [film.id, [
      ...source("EN film", "en.wikipedia.org", en.get(first?.en?.value ?? ""), 130_000),
      ...source("EN accolades", "en.wikipedia.org", lists.get(list ?? ""), 60_000),
      ...source("FR film", "fr.wikipedia.org", fr.get(first?.fr?.value ?? ""), 80_000),
      ...directors.flatMap((d) => source("EN director", "en.wikipedia.org", en.get(d), 90_000)),
    ]]
  }))
}

// ── Prompts ────────────────────────────────────────────────────────────────
const extractPrompt = (film: Film) => `Voici des textes sur le film "${film.title}" (${film.year}, ${film.director}).

${JSON.stringify({ cultural_note: film.cultural_note, ...film.pre_watch_context }, null, 1)}

Liste les affirmations FACTUELLES et VÉRIFIABLES dans une encyclopédie : prix et nominations, dates, chiffres, personnes (qui a fait quoi), lieux et conditions de tournage, adaptation, chronologie de la filmographie, événements historiques datés.
Ignore les jugements de valeur, les interprétations, les influences vagues, les conseils de visionnage et le simple rappel du titre, de l'année, du pays ou du réalisateur.
Une affirmation = un seul fait, autonome (nomme le film ou la personne). Pas de doublon. Ne corrige rien : reprends ce que dit le texte, même si c'est faux.

Réponds en JSON : {"claims":[{"claim":"...","type":"award|date|person|production|filmography|history|other","field":"nom du champ","quote":"extrait exact du texte"}]}`

const judgePrompt = (film: Film, claims: Claim[], docs: Source[]) => `Tu vérifies des affirmations sur le film "${film.title}" (${film.year}, ${film.director}) UNIQUEMENT avec les articles ci-dessous, jamais avec ta mémoire.

${docs.map((d) => `===== ${d.label} =====\n${d.text}`).join("\n\n")}

===== AFFIRMATIONS =====
${claims.map((c, n) => `${n}. ${c.claim}`).join("\n")}

Pour chaque affirmation :
- "supported" : un passage la confirme ;
- "contradicted" : un passage est incompatible avec elle (autre nombre de prix, autre date, autre personne...). L'absence d'information n'est PAS une contradiction, sauf si l'article donne une liste complète qui l'exclut ;
- "not_found" : les articles ne permettent pas de trancher.
"evidence" : copie EXACTE et continue d'un court passage (moins de 200 caractères) d'un article, dans sa langue, sans points de suspension. Vide si not_found.
"explanation" : une phrase en français.

Réponds en JSON : {"verdicts":[{"n":0,"verdict":"...","evidence":"...","explanation":"..."}]}`

const squash = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "")

async function check(film: Film, docs: Source[]) {
  const { claims } = await cached(`claims-${film.id}`, () => gemini<{ claims: Claim[] }>(extractPrompt(film)))
  const { verdicts } = docs.length === 0
    ? { verdicts: [] as Verdict[] }
    : await cached(`verdicts-${film.id}`, () =>
        gemini<{ verdicts: Verdict[] }>(judgePrompt(film, claims, docs)).catch((error: Error) => {
          // The provider's content filter refuses a few films: their claims stay unchecked.
          if (!error.message.includes("content_filter")) throw error
          return { verdicts: [] }
        }))
  return {
    id: film.id, title: film.title, year: film.year, judged: verdicts.length > 0, sources: docs.map((d) => d.url),
    claims: claims.map((c, n) => {
      const v = verdicts.find((x) => Number(x.n) === n)
      const evidence = squash(v?.evidence ?? "")
      const source = evidence.length >= 8 ? docs.find((d) => squash(d.text).includes(evidence)) : undefined
      const verdict = v && v.verdict !== "not_found" && source ? v.verdict : "not_found"
      return { ...c, verdict, model_verdict: v?.verdict ?? null, evidence: v?.evidence ?? "", source: source?.url ?? null, explanation: v?.explanation ?? "" }
    }),
  }
}

const sample = draw(films)
const sourcesByFilm = await allSources(sample)
console.log("articles:", [...sourcesByFilm.values()].flat().length)
const results = new Array<Awaited<ReturnType<typeof check>>>(sample.length)
const failed: string[] = []
let next = 0
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (next < sample.length) {
    const i = next++
    try {
      results[i] = await check(sample[i], sourcesByFilm.get(sample[i].id) ?? [])
    } catch (error) {
      failed.push(`${sample[i].title}: ${(error as Error).message}`)
    }
  }
}))
if (failed.length > 0) {
  console.error("Failed, run again (finished films are cached):", failed)
  process.exit(1)
}
writeFileSync(new URL("fact-check-verdicts.json", new URL(".", import.meta.url)), JSON.stringify({ model: MODEL, seed: SEED, films: results }, null, 1) + "\n")

const all = results.filter((r) => r.judged).flatMap((r) => r.claims)
const count = (v: string) => all.filter((c) => c.verdict === v).length
console.log({
  films: results.length, notJudged: results.filter((r) => !r.judged).map((r) => r.title), claims: all.length,
  supported: count("supported"), contradicted: count("contradicted"), not_found: count("not_found"),
  droppedForMissingQuote: all.filter((c) => c.verdict === "not_found" && c.model_verdict && c.model_verdict !== "not_found").length,
  calls, tokens,
})
