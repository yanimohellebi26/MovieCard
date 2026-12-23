/**
 * CineBot retrieval over the in-memory catalogue (341 films): weighted keyword search on
 * titles, people and synopsis, plus country / genre / decade / movement filters read from
 * the question. No runtime import, so the evaluation script can load this file directly.
 */

export interface SearchableFilm {
  readonly title: string
  readonly original_title: string | null
  readonly year: number
  readonly director: string
  readonly country: readonly string[]
  readonly genre: readonly string[]
  readonly movement: string | null
  readonly language: string | null
  readonly main_cast: readonly string[] | null
  readonly synopsis: string | null
  readonly imdb_rating: number | null
}

export interface ParsedQuestion {
  /** Useful words, accents folded, in order. */
  readonly terms: readonly string[]
  readonly countries: readonly string[]
  readonly genres: readonly string[]
  readonly decades: readonly number[]
  readonly movements: readonly string[]
  readonly languages: readonly string[]
  readonly silent: boolean
  /** The user wants something new to watch: films already seen are excluded. */
  readonly wantsRecommendation: boolean
  /** The question is about the user's own recent films. */
  readonly aboutHistory: boolean
}

/** Lowercase, accents folded ("Amélie" -> "amelie"), punctuation turned into spaces. */
export function normalizeText(text: string): string {
  return text
    .replace(/½/g, " 1 2")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .replace(/ø/g, "o")
    .replace(/ß/g, "ss")
    .replace(/œ/g, "oe")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
}

const STOP_WORDS = new Set(
  `the a an and or but in on at to for of with by from is are was were be been being have has had do does did
  will would could should may might can i me my you your he she it we they his her him their its this that these
  those there here what which who whom whose how why when where not no any some more most very just about again
  please want need give show find look looking let get got go going make s t d m re ve ll isn don haven didn
  film films movie movies cinema watch watched watching see seen tell recommend recommendation suggest suggestion
  know think like love enjoy consider considered masterpiece classic best good great worth star stars directed
  director direct directs play plays played happens happen explain ending end start beginner tonight something
  someone anything another other else yet recently lately two compare all
  le la les un une des du de et ou au aux en dans sur par pour avec sans ce cet cette ces je tu il elle nous vous
  ils elles mon ma mes ton ta tes son sa ses leur leurs est sont qui que quoi quel quelle quels quelles voir
  regarder cherche chercher conseille conseiller moi parle propos ne pas plus tres bon bonne d l j c n qu
  ai as vu vus vue jamais encore soir deux recemment recent recents dernier derniers recommande recommandez propose
  proposez commencer pourquoi compte autant raconte explique`
    .split(/\s+/)
)

const COUNTRY_WORDS: Record<string, readonly string[]> = {
  Italy: ["italian", "italy", "italien", "italienne", "italie"],
  Algeria: ["algerian", "algeria", "algerien", "algerienne", "algerie"],
  Iran: ["iranian", "iran", "persian", "iranien", "iranienne"],
  UK: ["british", "english film", "uk", "united kingdom", "britain", "england", "britannique", "anglais", "anglaise"],
  USA: ["american", "usa", "united states", "hollywood", "americain", "americaine"],
  Japan: ["japanese", "japan", "japonais", "japonaise", "japon", "anime"],
  "South Korea": ["korean", "korea", "coreen", "coreenne", "coree"],
  China: ["chinese", "china", "chinois", "chinoise", "chine"],
  Belgium: ["belgian", "belgium", "belge", "belgique"],
  France: ["french", "france", "francais", "francaise"],
  India: ["indian", "india", "bollywood", "indien", "indienne", "inde"],
  Brazil: ["brazilian", "brazil", "bresilien", "bresilienne", "bresil"],
  Russia: ["russian", "russia", "soviet", "russe", "russie", "sovietique"],
  Australia: ["australian", "australia", "australien", "australienne", "australie"],
  Mexico: ["mexican", "mexico", "mexicain", "mexicaine", "mexique"],
  Spain: ["spanish", "spain", "espagnol", "espagnole", "espagne"],
  Denmark: ["danish", "denmark", "danois", "danoise", "danemark"],
  Germany: ["german", "germany", "allemand", "allemande", "allemagne"],
  Colombia: ["colombian", "colombia", "colombien", "colombienne", "colombie"],
  Romania: ["romanian", "romania", "roumain", "roumaine", "roumanie"],
  "Hong Kong": ["hong kong", "cantonese"],
  Sweden: ["swedish", "sweden", "suedois", "suedoise", "suede"],
  Taiwan: ["taiwanese", "taiwan", "taiwanais", "taiwanaise"],
  Hungary: ["hungarian", "hungary", "hongrois", "hongroise", "hongrie"],
  Austria: ["austrian", "austria", "autrichien", "autrichienne", "autriche"],
  Finland: ["finnish", "finland", "finlandais", "finlandaise", "finlande"],
  Argentina: ["argentinian", "argentine", "argentina", "argentin"],
  Senegal: ["senegalese", "senegal", "senegalais", "senegalaise"],
  Turkey: ["turkish", "turkey", "turc", "turque", "turquie"],
  "Bosnia and Herzegovina": ["bosnian", "bosnia", "bosniaque", "bosnie"],
  "New Zealand": ["new zealand", "nouvelle zelande", "neo zelandais"],
  Poland: ["polish", "poland", "polonais", "polonaise", "pologne"],
  Mauritania: ["mauritanian", "mauritania", "mauritanien", "mauritanie"],
  Iceland: ["icelandic", "iceland", "islandais", "islandaise", "islande"],
  Canada: ["canadian", "canada", "canadien", "canadienne", "quebecois"],
  Ireland: ["irish", "ireland", "irlandais", "irlandaise", "irlande"],
  Lebanon: ["lebanese", "lebanon", "libanais", "libanaise", "liban"],
  Greece: ["greek", "greece", "grec", "grecque", "grece"],
  "South Africa": ["south african", "south africa", "sud africain", "afrique du sud"],
  Thailand: ["thai", "thailand", "thailandais", "thailande"],
  Philippines: ["filipino", "philippine", "philippines", "philippin"],
  "Czech Republic": ["czech", "tcheque"],
  Vietnam: ["vietnamese", "vietnam", "vietnamien", "vietnamienne"],
  Nigeria: ["nigerian", "nigeria", "nollywood", "nigerien"],
}

const REGION_WORDS: readonly (readonly [readonly string[], readonly string[]])[] = [
  [["african", "africa", "africain", "africaine", "afrique"], ["Senegal", "Mauritania", "Nigeria", "South Africa", "Algeria"]],
  [["latin america", "latin american", "south american", "amerique latine", "latino"], ["Mexico", "Argentina", "Brazil", "Colombia"]],
  [["scandinavian", "nordic", "scandinave"], ["Sweden", "Denmark", "Finland", "Iceland"]],
  [["asian", "asia", "asiatique", "asie"], ["Japan", "South Korea", "China", "Hong Kong", "Taiwan", "India", "Thailand", "Vietnam", "Philippines"]],
]

const GENRE_WORDS: Record<string, readonly string[]> = {
  Drama: ["drama", "dramas", "drame", "drames"],
  War: ["war film", "war movie", "war films", "war movies", "film de guerre", "films de guerre"],
  History: ["historical", "historique"],
  Romance: ["romance", "romances", "romantic", "love story", "romantique", "histoire d amour"],
  Animation: ["animation", "animated", "anime", "cartoon", "dessin anime"],
  "Sci-Fi": ["sci fi", "scifi", "science fiction", "sf"],
  Action: ["action"],
  Horror: ["horror", "scary", "horreur", "epouvante"],
  Thriller: ["thriller", "thrillers", "suspense"],
  Adventure: ["adventure", "aventure"],
  Crime: ["crime film", "crime movie", "crime films", "gangster", "gangsters", "mafia", "heist", "policier", "polar"],
  Comedy: ["comedy", "comedies", "funny", "comedie", "comedies", "drole"],
  Musical: ["musical", "musicals", "comedie musicale"],
  Western: ["western", "westerns"],
  Family: ["family film", "family movie", "for kids", "for children", "film familial", "pour enfants"],
  Mystery: ["mystery", "whodunit", "detective"],
  Fantasy: ["fantasy", "fantastique"],
  Sport: ["sports film", "sports movie", "sport"],
  Documentary: ["documentary", "documentaire"],
}

const MOVEMENT_WORDS: Record<string, readonly string[]> = {
  "Nouvelle Vague": ["french new wave", "nouvelle vague"],
  "New Hollywood": ["new hollywood", "nouvel hollywood"],
  "Japanese Golden Age": ["japanese golden age", "age d or japonais"],
  Neorealism: ["neorealism", "neorealist", "neo realism", "neorealisme", "neorealiste"],
  "German Expressionism": ["expressionism", "expressionist", "expressionnisme", "expressionniste"],
  "New German Cinema": ["new german cinema"],
  "Film Noir": ["film noir", "films noirs", "noir film", "noir"],
  "Soviet Montage": ["soviet montage", "montage sovietique"],
  "Iranian New Wave": ["iranian new wave"],
  "Romanian New Wave": ["romanian new wave"],
  "Czech New Wave": ["czech new wave"],
  "Dogme 95": ["dogme", "dogme 95"],
  "Indian Parallel Cinema": ["parallel cinema"],
}

const DECADE_WORDS: Record<string, number> = {
  twenties: 1920, thirties: 1930, forties: 1940, fifties: 1950,
  sixties: 1960, seventies: 1970, eighties: 1980, nineties: 1990,
}

const hasPhrase = (text: string, phrase: string) => ` ${text} `.includes(` ${phrase} `)

function matchDictionary(text: string, dictionary: Record<string, readonly string[]>, used: Set<string>): string[] {
  const found: string[] = []
  for (const [value, phrases] of Object.entries(dictionary)) {
    const matched = phrases.filter((p) => hasPhrase(text, p))
    if (matched.length === 0) continue
    found.push(value)
    for (const p of matched) for (const word of p.split(" ")) used.add(word)
  }
  return found
}

function parseDecades(text: string, used: Set<string>): number[] {
  const decades = new Set<number>()
  // "1960s", "60s", "1960 s" (from "1960's"), "annees 60"
  for (const m of text.matchAll(/\b(?:(19|20)?([0-9]0) ?s|annees (19|20)?([0-9]0))\b/g)) {
    const century = m[1] ?? m[3]
    const tens = Number(m[2] ?? m[4])
    decades.add(century ? Number(century) * 100 + tens : tens === 0 || tens === 10 ? 2000 + tens : 1900 + tens)
    for (const word of m[0].split(" ")) used.add(word)
  }
  for (const [word, decade] of Object.entries(DECADE_WORDS)) {
    if (!hasPhrase(text, word)) continue
    decades.add(decade)
    used.add(word)
  }
  return [...decades]
}

export function parseQuestion(question: string): ParsedQuestion {
  const text = normalizeText(question)
  const used = new Set<string>()

  const movements = matchDictionary(text, MOVEMENT_WORDS, used)
  const countries = matchDictionary(text, COUNTRY_WORDS, used)
  for (const [phrases, regionCountries] of REGION_WORDS) {
    // "South African" already names a country.
    if (countries.includes("South Africa") && regionCountries.includes("South Africa")) continue
    const matched = phrases.filter((p) => hasPhrase(text, p))
    if (matched.length === 0) continue
    countries.push(...regionCountries.filter((c) => !countries.includes(c)))
    for (const p of matched) for (const word of p.split(" ")) used.add(word)
  }

  const languages: string[] = []
  if (hasPhrase(text, "spanish language")) {
    languages.push("es")
    used.add("language")
    if (countries.length > 1) countries.splice(countries.indexOf("Spain"), 1)
  }

  const genres = matchDictionary(text, GENRE_WORDS, used)
  const decades = parseDecades(text, used)
  const silent = /\b(silent|muet)\b/.test(text)
  if (silent) used.add("silent").add("muet")

  const terms = [
    ...new Set(text.split(" ").filter((w) => w.length > 0 && !STOP_WORDS.has(w) && !used.has(w))),
  ]

  const wantsRecommendation =
    /\b(recommend\w*|suggest\w*|propose\w*|conseill\w*|recommand\w*|haven t seen|not seen yet|never seen|pas encore vu|to watch|for tonight|ce soir|should i (?:watch|see|start)|else should i|quoi regarder|je cherche|i want an?|i d like)\b/.test(text)
  const aboutHistory =
    /\b((?:i ve|i have|i) (?:just |recently |already )?(?:watched|seen)|my (?:last|recent|favou?rite|history|collection)|j ai vus?|mes films)\b/.test(text)

  return {
    terms, countries, genres, decades, movements, languages, silent,
    wantsRecommendation, aboutHistory: aboutHistory && !wantsRecommendation,
  }
}

const WEIGHTS = { title: 6, original: 5, director: 5, cast: 3, synopsis: 1.5, facet: 8, movement: 10, titlePhrase: 25 }

/** Light plural folding, so "samurais" finds "samurai". */
const stem = (word: string) => (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word)
const tokenSet = (text: string | null | undefined) => new Set(normalizeText(text ?? "").split(" ").filter(Boolean).map(stem))

interface IndexedFilm<T> {
  readonly film: T
  readonly titles: readonly { readonly raw: string; readonly text: string }[]
  readonly fields: readonly { readonly tokens: ReadonlySet<string>; readonly weight: number }[]
}

export interface FilmIndex<T extends SearchableFilm> {
  readonly entries: readonly IndexedFilm<T>[]
  readonly documentFrequency: ReadonlyMap<string, number>
}

export function buildFilmIndex<T extends SearchableFilm>(films: readonly T[]): FilmIndex<T> {
  const documentFrequency = new Map<string, number>()
  const entries = films.map((film) => {
    const fields = [
      { tokens: tokenSet(film.title), weight: WEIGHTS.title },
      { tokens: tokenSet(film.original_title), weight: WEIGHTS.original },
      { tokens: tokenSet(film.director), weight: WEIGHTS.director },
      { tokens: tokenSet((film.main_cast ?? []).join(" ")), weight: WEIGHTS.cast },
      { tokens: tokenSet(film.synopsis), weight: WEIGHTS.synopsis },
    ]
    for (const token of new Set(fields.flatMap((f) => [...f.tokens]))) {
      documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1)
    }
    const titles = [film.title, film.original_title]
      .filter((t): t is string => Boolean(t))
      .map((raw) => ({ raw, text: normalizeText(raw) }))
    return { film, titles, fields }
  })
  return { entries, documentFrequency }
}

/**
 * Whole title present in the question. A one-word title ("Her", "M", "Heat") must also keep
 * its capital letter, otherwise "tell me about her films" would find Spike Jonze.
 */
function mentionsTitle(question: string, text: string, title: { raw: string; text: string }): boolean {
  if (!title.text || !hasPhrase(text, title.text)) return false
  if (title.text.includes(" ") || title.text.length > 6) return true
  const folded = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  return folded(question).split(/[^\p{L}\p{N}]+/u).includes(folded(title.raw))
}

export interface SearchOptions<T> {
  readonly limit?: number
  readonly exclude?: (film: T) => boolean
}

export interface ScoredFilm<T> {
  readonly film: T
  readonly score: number
}

export function searchFilms<T extends SearchableFilm>(
  index: FilmIndex<T>,
  question: string,
  { limit = 5, exclude }: SearchOptions<T> = {}
): ScoredFilm<T>[] {
  const parsed = parseQuestion(question)
  const text = normalizeText(question)
  const terms = [...new Set(parsed.terms.map(stem))]
  const total = index.entries.length
  const idf = (term: string) => Math.log(1 + total / (index.documentFrequency.get(term) ?? total)) / Math.log(1 + total)

  const scored: ScoredFilm<T>[] = []
  for (const { film, titles, fields } of index.entries) {
    if (exclude?.(film)) continue
    let score = 0

    if (titles.some((t) => mentionsTitle(question, text, t))) score += WEIGHTS.titlePhrase
    for (const term of terms) {
      const best = Math.max(0, ...fields.map((f) => (f.tokens.has(term) ? f.weight : 0)))
      score += best * idf(term)
    }

    if (parsed.countries.some((c) => film.country.includes(c))) score += WEIGHTS.facet
    score += parsed.genres.filter((g) => film.genre.includes(g)).length * WEIGHTS.facet
    if (parsed.decades.includes(Math.floor(film.year / 10) * 10)) score += WEIGHTS.facet
    if (parsed.silent && film.year < 1930) score += WEIGHTS.facet
    if (film.language && parsed.languages.includes(film.language)) score += WEIGHTS.facet
    if (film.movement && parsed.movements.includes(film.movement)) score += WEIGHTS.movement

    if (score > 0) scored.push({ film, score })
  }

  return scored
    .sort((a, b) => b.score - a.score || (b.film.imdb_rating ?? 0) - (a.film.imdb_rating ?? 0))
    .slice(0, limit)
}

/** Reciprocal rank fusion of several rankings (k = 60, the usual constant). */
export function fuseRankings<T>(rankings: readonly (readonly T[])[], limit = 5, k = 60): T[] {
  const scores = new Map<T, number>()
  for (const ranking of rankings) {
    ranking.forEach((item, rank) => scores.set(item, (scores.get(item) ?? 0) + 1 / (k + rank + 1)))
  }
  return [...scores.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([item]) => item)
}
