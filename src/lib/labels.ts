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

export const genreLabel = (genre: string): string => GENRE_LABELS[genre] ?? genre
export const countryLabel = (country: string): string => COUNTRY_LABELS[country] ?? country

/** "Italie, Algérie" */
export const joinLabels = (values: readonly string[], label: (value: string) => string): string =>
  values.map(label).join(", ")

/** Options of a filter, sorted by their French label. */
export function sortedByLabel(values: readonly string[], label: (value: string) => string): string[] {
  return [...values].sort((a, b) => label(a).localeCompare(label(b), "fr"))
}

/** "1967-1980" → "1967–1980", "1998-present" → "depuis 1998" */
export function periodLabel(period: string): string {
  const open = /^(\d{4})-present$/.exec(period)
  return open ? `depuis ${open[1]}` : period.replace("-", "\u2013")
}

export const DIFFICULTY_LABELS = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
} as const
