/**
 * Precomputes gemini-embedding-001 vectors (768 dimensions, unit length, int8 in base64)
 * for the catalogue and the 50 evaluation questions, through Vertex AI. One call per text.
 *
 *   node --env-file=.env scripts/eval/build-embeddings.ts catalog.json
 */
import { readFileSync, writeFileSync } from "node:fs"

const DIMENSIONS = 768
const CONCURRENCY = 8

interface Film {
  id: string; title: string; original_title: string | null; year: number; director: string
  country: string[]; genre: string[]; movement: string | null; main_cast: string[] | null; synopsis: string | null
}

const { VERTEX_API_KEY: key, VERTEX_PROJECT: project } = process.env
if (!key || !project) throw new Error("VERTEX_API_KEY and VERTEX_PROJECT are required")
const here = new URL(".", import.meta.url)
const films = JSON.parse(readFileSync(process.argv[2] ?? "catalog.json", "utf8")) as Film[]
const questions = (JSON.parse(readFileSync(new URL("cinebot-questions.json", here), "utf8")) as { q: string }[]).map((x) => x.q)

async function embed(content: string, task_type: string): Promise<string> {
  const url = `https://us-central1-aiplatform.googleapis.com/v1/projects/${project}/locations/us-central1/publishers/google/models/gemini-embedding-001:predict`
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      headers: { "Content-Type": "application/json", "x-goog-api-key": key! },
      body: JSON.stringify({ instances: [{ content, task_type }], parameters: { outputDimensionality: DIMENSIONS } }),
    }).catch(() => null)
    if (res?.ok) {
      const values = (await res.json()).predictions[0].embeddings.values as number[]
      const norm = Math.hypot(...values)
      const peak = Math.max(...values.map(Math.abs)) / norm
      // Scale per vector: cosine similarity does not depend on it.
      return Buffer.from(Int8Array.from(values, (v) => Math.round((v / norm / peak) * 127)).buffer).toString("base64")
    }
    if (res && res.status !== 429 && res.status < 500) throw new Error(`Embedding failed: ${res.status} ${(await res.text()).slice(0, 300)}`)
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
  }
  throw new Error("Embedding failed after 4 attempts")
}

const document = (f: Film) =>
  [
    `${f.title}${f.original_title && f.original_title !== f.title ? ` (${f.original_title})` : ""}, ${f.year}`,
    `Directed by ${f.director}. Country: ${f.country.join(", ")}. Genre: ${f.genre.join(", ")}.${f.movement ? ` Movement: ${f.movement}.` : ""}`,
    f.main_cast?.length ? `Cast: ${f.main_cast.join(", ")}.` : "",
    f.synopsis ?? "",
  ].filter(Boolean).join("\n")

const jobs = [
  ...films.map((f) => ({ group: "films" as const, name: f.id, text: document(f), task: "RETRIEVAL_DOCUMENT" })),
  ...questions.map((q) => ({ group: "questions" as const, name: q, text: q, task: "RETRIEVAL_QUERY" })),
]
const output = { model: "gemini-embedding-001", dimensions: DIMENSIONS, films: {} as Record<string, string>, questions: {} as Record<string, string> }
const vectors = new Array<string>(jobs.length)
let next = 0
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (next < jobs.length) {
    const i = next++
    vectors[i] = await embed(jobs[i].text, jobs[i].task)
  }
}))
jobs.forEach((job, i) => { output[job.group][job.name] = vectors[i] })
const { films: filmVectors, questions: questionVectors, ...meta } = output
writeFileSync(new URL("../../src/data/film-embeddings.json", here), JSON.stringify({ ...meta, films: filmVectors }) + "\n")
writeFileSync(new URL("cinebot-question-embeddings.json", here), JSON.stringify({ ...meta, questions: questionVectors }) + "\n")
console.log(`${films.length} films, ${questions.length} questions, ${jobs.reduce((s, j) => s + j.text.length, 0)} characters`)
