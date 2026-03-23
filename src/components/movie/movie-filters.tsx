"use client"

import { useState } from "react"

interface MovieFiltersProps {
  readonly genres: readonly string[]
  readonly countries: readonly string[]
  readonly onFiltersChange: (filters: {
    genre?: string
    country?: string
    maxRuntime?: number
    decade?: string
  }) => void
}

const DECADES = [
  { label: "Before 1960", value: "1920" },
  { label: "1960s", value: "1960" },
  { label: "1970s", value: "1970" },
  { label: "1980s", value: "1980" },
  { label: "1990s", value: "1990" },
  { label: "2000s", value: "2000" },
  { label: "2010s", value: "2010" },
  { label: "2020s", value: "2020" },
]

const RUNTIMES = [
  { label: "< 90 min", value: 90 },
  { label: "< 2h", value: 120 },
  { label: "< 2h30", value: 150 },
  { label: "< 3h", value: 180 },
]

export function MovieFilters({ genres, countries, onFiltersChange }: MovieFiltersProps) {
  const [genre, setGenre] = useState("")
  const [country, setCountry] = useState("")
  const [maxRuntime, setMaxRuntime] = useState<number | undefined>()
  const [decade, setDecade] = useState("")
  const [isOpen, setIsOpen] = useState(false)

  function handleChange(updates: {
    genre?: string
    country?: string
    maxRuntime?: number | undefined
    decade?: string
  }) {
    const newGenre = updates.genre ?? genre
    const newCountry = updates.country ?? country
    const newRuntime = "maxRuntime" in updates ? updates.maxRuntime : maxRuntime
    const newDecade = updates.decade ?? decade

    if ("genre" in updates) setGenre(newGenre)
    if ("country" in updates) setCountry(newCountry)
    if ("maxRuntime" in updates) setMaxRuntime(newRuntime)
    if ("decade" in updates) setDecade(newDecade)

    onFiltersChange({
      genre: newGenre || undefined,
      country: newCountry || undefined,
      maxRuntime: newRuntime,
      decade: newDecade || undefined,
    })
  }

  function handleReset() {
    setGenre("")
    setCountry("")
    setMaxRuntime(undefined)
    setDecade("")
    onFiltersChange({})
  }

  const hasFilters = genre || country || maxRuntime || decade

  return (
    <div className="w-full max-w-lg mx-auto">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors flex items-center gap-1 mx-auto"
      >
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
        Filters {hasFilters ? "(active)" : "(optional)"}
      </button>

      {isOpen && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <select
            value={genre}
            onChange={(e) => handleChange({ genre: e.target.value })}
            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <select
            value={country}
            onChange={(e) => handleChange({ country: e.target.value })}
            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="">All countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={maxRuntime ?? ""}
            onChange={(e) =>
              handleChange({
                maxRuntime: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="">Any duration</option>
            {RUNTIMES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>

          <select
            value={decade}
            onChange={(e) => handleChange({ decade: e.target.value })}
            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="">Any era</option>
            {DECADES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="col-span-2 text-xs text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}
