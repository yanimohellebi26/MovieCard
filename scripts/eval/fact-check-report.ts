/**
 * Error rate of the AI-written texts, from fact-check-verdicts.json corrected by the review
 * in fact-check-review.json. No network call.
 *
 *   node scripts/eval/fact-check-report.ts
 */
import { readFileSync } from "node:fs"

interface Claim { claim: string; field: string; type: string; verdict: string }
const here = new URL(".", import.meta.url)
const read = <T,>(name: string) => JSON.parse(readFileSync(new URL(name, here), "utf8")) as T
const { films } = read<{ films: { title: string; judged: boolean; claims: Claim[] }[] }>("fact-check-verdicts.json")
const { verdicts } = read<{ verdicts: { film: string; n: number; verdict: string }[] }>("fact-check-review.json")

const used = new Set<object>()
const reviewed = films.filter((f) => f.judged).map((f) => ({
  title: f.title,
  claims: f.claims.map((c, n) => {
    const review = verdicts.find((v) => v.film === f.title && v.n === n)
    if (review) used.add(review)
    if (!review && c.verdict === "contradicted") throw new Error(`Not reviewed: ${f.title} #${n}`)
    return { ...c, verdict: review?.verdict ?? c.verdict }
  }),
}))
if (used.size !== verdicts.length) throw new Error("A review matches no claim")

/** Wilson 95% interval. */
function wilson(k: number, n: number): [number, number] {
  const z = 1.96, p = k / n, d = 1 + (z * z) / n
  const mid = p + (z * z) / (2 * n), half = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))
  return [(mid - half) / d, (mid + half) / d]
}
/** 95% interval when whole films are redrawn: claims about one film are not independent. */
function bootstrap(isError: (v: string) => boolean): [number, number] {
  let a = 1
  const random = () => { a = (Math.imul(a, 48271) >>> 0) % 2147483647; return a / 2147483647 }
  const rates = Array.from({ length: 10_000 }, () => {
    let k = 0, n = 0
    for (let i = 0; i < reviewed.length; i++) {
      for (const c of reviewed[Math.floor(random() * reviewed.length)].claims) {
        if (c.verdict === "not_found") continue
        n++
        if (isError(c.verdict)) k++
      }
    }
    return k / n
  }).sort((x, y) => x - y)
  return [rates[250], rates[9749]]
}

const pct = (x: number) => `${(100 * x).toFixed(1).replace(".", ",")} %`
const range = ([lo, hi]: [number, number]) => `${pct(lo)} à ${pct(hi)}`
const all = reviewed.flatMap((f) => f.claims)
const count = (list: Claim[], v: string) => list.filter((c) => c.verdict === v).length

console.log("| Champ | Affirmations | Confirmées | Erreurs | Discutables | Introuvables |\n|---|---|---|---|---|---|")
for (const field of [...new Set(all.map((c) => c.field)), "total"]) {
  const list = field === "total" ? all : all.filter((c) => c.field === field)
  console.log(`| ${field} | ${list.length} | ${count(list, "supported")} | ${count(list, "error")} | ${count(list, "doubtful")} | ${count(list, "not_found")} |`)
}
const n = all.length - count(all, "not_found")
const errors = count(all, "error"), wide = errors + count(all, "doubtful")
console.log({
  films: reviewed.length, filmsWithError: reviewed.filter((f) => count(f.claims, "error") > 0).length, checkable: n,
  strict: `${errors}/${n} = ${pct(errors / n)}, Wilson ${range(wilson(errors, n))}, par film ${range(bootstrap((v) => v === "error"))}`,
  wide: `${wide}/${n} = ${pct(wide / n)}, Wilson ${range(wilson(wide, n))}, par film ${range(bootstrap((v) => v !== "supported"))}`,
})
