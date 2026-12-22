/**
 * Exports the public catalogue of the live demo as JSON, read-only and without any key:
 * /timeline lists every film id, /api/movies/[id] returns the row.
 *
 * Usage: node scripts/eval/export-catalog.mjs [out.json] [base-url]
 */
import { writeFileSync } from "node:fs"

const out = process.argv[2] ?? "catalog.json"
const base = process.argv[3] ?? "https://moviecard-seven.vercel.app"
const CONCURRENCY = 8

async function get(path) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(15_000) }).catch(() => null)
    // The timeline also carries movement ids: those answer 404.
    if (res?.ok || res?.status === 404) return res
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
  }
  throw new Error(`GET ${path} failed`)
}

const html = await (await get("/timeline")).text()
const ids = [...new Set(html.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g))]

const movies = []
let next = 0
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (next < ids.length) {
      const res = await get(`/api/movies/${ids[next++]}`)
      if (res.ok) movies.push((await res.json()).movie)
    }
  })
)

movies.sort((a, b) => a.id.localeCompare(b.id))
writeFileSync(out, JSON.stringify(movies, null, 1))
const filled = (key) => movies.filter((m) => m[key] && m[key].length !== 0).length
console.log({
  ids: ids.length,
  films: movies.length,
  synopsis: filled("synopsis"),
  cultural_note: filled("cultural_note"),
  pre_watch_context: filled("pre_watch_context"),
  anecdotes_post: filled("anecdotes_post"),
})
