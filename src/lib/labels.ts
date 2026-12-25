import { LOCALES, type Lang } from "@/lib/i18n"

/** French labels for values stored in English in the catalogue. */
export const GENRE_LABELS: Readonly<Record<string, string>> = {
  Action: "Action",
  Adventure: "Aventure",
  Animation: "Animation",
  Comedy: "Comédie",
  Crime: "Policier",
  Documentary: "Documentaire",
  Drama: "Drame",
  Family: "Famille",
  Fantasy: "Fantastique",
  History: "Histoire",
  Horror: "Horreur",
  Music: "Musique",
  Musical: "Comédie musicale",
  Mystery: "Mystère",
  Romance: "Romance",
  "Sci-Fi": "Science-fiction",
  Sport: "Sport",
  Thriller: "Thriller",
  War: "Guerre",
  Western: "Western",
}

export const COUNTRY_LABELS: Readonly<Record<string, string>> = {
  Algeria: "Algérie",
  Argentina: "Argentine",
  Australia: "Australie",
  Austria: "Autriche",
  Belgium: "Belgique",
  "Bosnia and Herzegovina": "Bosnie-Herzégovine",
  Brazil: "Brésil",
  Canada: "Canada",
  China: "Chine",
  Colombia: "Colombie",
  "Czech Republic": "Tchéquie",
  Denmark: "Danemark",
  Finland: "Finlande",
  France: "France",
  Germany: "Allemagne",
  Greece: "Grèce",
  "Hong Kong": "Hong Kong",
  Hungary: "Hongrie",
  Iceland: "Islande",
  India: "Inde",
  Iran: "Iran",
  Ireland: "Irlande",
  Italy: "Italie",
  Japan: "Japon",
  Lebanon: "Liban",
  Mauritania: "Mauritanie",
  Mexico: "Mexique",
  "New Zealand": "Nouvelle-Zélande",
  Nigeria: "Nigeria",
  Philippines: "Philippines",
  Poland: "Pologne",
  Romania: "Roumanie",
  Russia: "Russie",
  Senegal: "Sénégal",
  "South Africa": "Afrique du Sud",
  "South Korea": "Corée du Sud",
  Spain: "Espagne",
  Sweden: "Suède",
  Taiwan: "Taïwan",
  Thailand: "Thaïlande",
  Turkey: "Turquie",
  UK: "Royaume-Uni",
  USA: "États-Unis",
  Vietnam: "Viêt Nam",
}

type Label = (value: string, lang: Lang) => string

export const genreLabel: Label = (genre, lang) => (lang === "fr" ? (GENRE_LABELS[genre] ?? genre) : genre)
export const countryLabel: Label = (country, lang) => (lang === "fr" ? (COUNTRY_LABELS[country] ?? country) : country)

/** `directors.nationality` is stored in French, in the gender of the person: matched by its stem. */
const NATIONALITIES_EN: readonly (readonly [stem: string, english: string])[] = [
  ["américain", "American"], ["français", "French"], ["britannique", "British"], ["japonais", "Japanese"],
  ["italien", "Italian"], ["indien", "Indian"], ["allemand", "German"], ["espagnol", "Spanish"], ["russe", "Russian"],
  ["chinois", "Chinese"], ["suédois", "Swedish"], ["polonais", "Polish"], ["mexicain", "Mexican"],
  ["iranien", "Iranian"], ["taïwanais", "Taiwanese"], ["hongrois", "Hungarian"], ["brésilien", "Brazilian"],
  ["sud-coréen", "South Korean"], ["coréen du sud", "South Korean"], ["autrichien", "Austrian"], ["danois", "Danish"],
  ["australien", "Australian"], ["sénégalais", "Senegalese"], ["soviétique", "Soviet"], ["argentin", "Argentine"],
  ["tchèque", "Czech"], ["hongkong", "Hong Kong"], ["hong kong", "Hong Kong"], ["grec", "Greek"],
  ["canadien", "Canadian"], ["finlandais", "Finnish"], ["néo-zélandais", "New Zealander"], ["turc", "Turkish"],
  ["turque", "Turkish"], ["mauritanien", "Mauritanian"], ["thaïlandais", "Thai"], ["colombien", "Colombian"],
  ["roumain", "Romanian"], ["bosnien", "Bosnian"], ["sud-africain", "South African"], ["nigérian", "Nigerian"],
  ["islandais", "Icelandic"], ["belge", "Belgian"], ["philippin", "Filipino"], ["libanais", "Lebanese"],
  ["irlandais", "Irish"], ["franco-vietnamien", "French-Vietnamese"],
]

export const nationalityLabel: Label = (value, lang) => {
  if (lang === "fr") return value
  const folded = value.toLowerCase()
  return NATIONALITIES_EN.find(([stem]) => folded.startsWith(stem))?.[1] ?? value
}

/** "Italie, Algérie" */
export const joinLabels = (values: readonly string[], label: Label, lang: Lang): string =>
  values.map((value) => label(value, lang)).join(", ")

/** Options of a filter, sorted by their label. */
export function sortedByLabel(values: readonly string[], label: Label, lang: Lang): string[] {
  return [...values].sort((a, b) => label(a, lang).localeCompare(label(b, lang), LOCALES[lang]))
}

/** "1967-1980" → "1967–1980", "1998-present" → "depuis 1998" */
export function periodLabel(period: string, lang: Lang): string {
  const open = /^(\d{4})-present$/.exec(period)
  if (open) return lang === "fr" ? `depuis ${open[1]}` : `since ${open[1]}`
  return period.replace("-", "\u2013")
}

/** Names of the levels of difficulty, in French then in English. */
export const DIFFICULTY_LABELS = {
  beginner: ["Débutant", "Beginner"],
  intermediate: ["Intermédiaire", "Intermediate"],
  advanced: ["Avancé", "Advanced"],
} as const
