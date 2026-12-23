"use client"

import { useDeferredValue, useState } from "react"
import { FilmGrid, FilmPrint } from "@/components/movie/film-print"
import { Button } from "@/components/ui/button"
import { Input, Select } from "@/components/ui/input"
import type { CatalogueFilm } from "@/lib/catalogue"
import { countryLabel, genreLabel, sortedByLabel } from "@/lib/labels"

type ListedFilm = Pick<
  CatalogueFilm,
  "id" | "number" | "title" | "original_title" | "year" | "director" | "genre" | "country" | "poster_url" | "imdb_rating"
>

const SORTS = {
  recent: { label: "Plus récents", compare: (a: ListedFilm, b: ListedFilm) => b.number - a.number },
  old: { label: "Plus anciens", compare: (a: ListedFilm, b: ListedFilm) => a.number - b.number },
  title: { label: "De A à Z", compare: (a: ListedFilm, b: ListedFilm) => a.title.localeCompare(b.title, "fr") },
  rating: {
    label: "Meilleure note IMDb",
    compare: (a: ListedFilm, b: ListedFilm) => (b.imdb_rating ?? 0) - (a.imdb_rating ?? 0) || a.number - b.number,
  },
} as const
type Sort = keyof typeof SORTS

const PAGE_SIZE = 30

/** Lower case, no accent: "melies" finds "Méliès". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

const unique = (values: readonly string[]) => [...new Set(values)]

export function CatalogClient({ films }: { readonly films: readonly ListedFilm[] }) {
  const [search, setSearch] = useState("")
  const [genre, setGenre] = useState("")
  const [country, setCountry] = useState("")
  const [decade, setDecade] = useState("")
  const [sort, setSort] = useState<Sort>("recent")
  const [limit, setLimit] = useState(PAGE_SIZE)
  const query = plain(useDeferredValue(search).trim())

  const found = films
    .filter(
      (f) =>
        (!query || plain(`${f.title} ${f.original_title ?? ""} ${f.director}`).includes(query)) &&
        (!genre || f.genre.includes(genre)) &&
        (!country || f.country.includes(country)) &&
        (!decade || Math.floor(f.year / 10) * 10 === Number(decade))
    )
    .toSorted(SORTS[sort].compare)

  const narrowed = Boolean(query || genre || country || decade)

  /** Any new choice starts again from the top of the list. */
  const choose = (set: (value: string) => void) => (value: string) => {
    set(value)
    setLimit(PAGE_SIZE)
  }

  function clear() {
    setSearch("")
    setGenre("")
    setCountry("")
    setDecade("")
    setLimit(PAGE_SIZE)
  }

  return (
    <>
      <div className="grid grid-cols-2 items-end gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <Input
            label="Titre ou cinéaste"
            type="search"
            value={search}
            onChange={(e) => choose(setSearch)(e.target.value)}
          />
        </div>
        <Select label="Genre" value={genre} onChange={(e) => choose(setGenre)(e.target.value)}>
          <option value="">Tous</option>
          {sortedByLabel(unique(films.flatMap((f) => f.genre)), genreLabel).map((g) => (
            <option key={g} value={g}>{genreLabel(g)}</option>
          ))}
        </Select>
        <Select label="Pays" value={country} onChange={(e) => choose(setCountry)(e.target.value)}>
          <option value="">Tous</option>
          {sortedByLabel(unique(films.flatMap((f) => f.country)), countryLabel).map((c) => (
            <option key={c} value={c}>{countryLabel(c)}</option>
          ))}
        </Select>
        <Select label="Époque" value={decade} onChange={(e) => choose(setDecade)(e.target.value)}>
          <option value="">Toutes</option>
          {Array.from({ length: 11 }, (_, i) => 1920 + i * 10).map((d) => (
            <option key={d} value={d}>Années {d}</option>
          ))}
        </Select>
        <Select label="Ordre" value={sort} onChange={(e) => choose((v) => setSort(v as Sort))(e.target.value)}>
          {Object.entries(SORTS).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </Select>
      </div>

      <div className="mb-6 mt-6 flex min-h-11 items-center gap-5 border-t border-rule pt-3 text-[0.9375rem] text-muted">
        <p aria-live="polite">
          {found.length} {found.length > 1 ? "films" : "film"}
        </p>
        {narrowed && (
          <Button variant="ghost" className="px-0" onClick={clear}>Effacer les filtres</Button>
        )}
      </div>

      {found.length === 0 ? (
        <p className="max-w-md pb-24 leading-relaxed">
          Aucun film du catalogue ne réunit ces critères. Retirez un filtre pour élargir la liste.
        </p>
      ) : (
        <FilmGrid>
          {found.slice(0, limit).map((film) => (
            <FilmPrint key={film.id} film={film} number={film.number} />
          ))}
        </FilmGrid>
      )}

      {found.length > limit && (
        <div className="mt-10 text-center">
          <Button variant="secondary" onClick={() => setLimit(limit + PAGE_SIZE)}>
            Voir {Math.min(PAGE_SIZE, found.length - limit)} films de plus
          </Button>
        </div>
      )}
    </>
  )
}
