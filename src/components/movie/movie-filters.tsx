"use client"

import { Select } from "@/components/ui/input"
import { countryLabel, genreLabel, sortedByLabel } from "@/lib/labels"
import type { DrawFilters } from "@/lib/tonight"

const DECADES = Array.from({ length: 11 }, (_, i) => String(1920 + i * 10))

const RUNTIMES = [
  { label: "Moins de 1 h 30", value: 90 },
  { label: "Moins de 2 h", value: 120 },
  { label: "Moins de 2 h 30", value: 150 },
  { label: "Moins de 3 h", value: 180 },
]

interface MovieFiltersProps {
  readonly genres: readonly string[]
  readonly countries: readonly string[]
  readonly value: DrawFilters
  readonly onChange: (filters: DrawFilters) => void
}

/** What the draw must respect. Everything is optional. */
export function MovieFilters({ genres, countries, value, onChange }: MovieFiltersProps) {
  const set = (key: keyof DrawFilters, raw: string) =>
    onChange({ ...value, [key]: raw === "" ? undefined : key === "maxRuntime" ? Number(raw) : raw })

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      <Select label="Genre" value={value.genre ?? ""} onChange={(e) => set("genre", e.target.value)}>
        <option value="">Tous</option>
        {sortedByLabel(genres, genreLabel).map((g) => (
          <option key={g} value={g}>{genreLabel(g)}</option>
        ))}
      </Select>
      <Select label="Pays" value={value.country ?? ""} onChange={(e) => set("country", e.target.value)}>
        <option value="">Tous</option>
        {sortedByLabel(countries, countryLabel).map((c) => (
          <option key={c} value={c}>{countryLabel(c)}</option>
        ))}
      </Select>
      <Select label="Durée" value={value.maxRuntime ?? ""} onChange={(e) => set("maxRuntime", e.target.value)}>
        <option value="">Toutes</option>
        {RUNTIMES.map((r) => (
          <option key={r.value} value={r.value}>{r.label}</option>
        ))}
      </Select>
      <Select label="Époque" value={value.decade ?? ""} onChange={(e) => set("decade", e.target.value)}>
        <option value="">Toutes</option>
        {DECADES.map((d) => (
          <option key={d} value={d}>Années {d}</option>
        ))}
      </Select>
    </div>
  )
}
