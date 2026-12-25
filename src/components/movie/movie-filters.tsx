"use client"

import { Select } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n/client"
import { countryLabel, genreLabel, sortedByLabel } from "@/lib/labels"
import type { DrawFilters } from "@/lib/tonight"

const DECADES = Array.from({ length: 11 }, (_, i) => String(1920 + i * 10))

const RUNTIMES = [
  { label: ["Moins de 1 h 30", "Under 1h 30m"], value: 90 },
  { label: ["Moins de 2 h", "Under 2h"], value: 120 },
  { label: ["Moins de 2 h 30", "Under 2h 30m"], value: 150 },
  { label: ["Moins de 3 h", "Under 3h"], value: 180 },
] as const

interface MovieFiltersProps {
  readonly genres: readonly string[]
  readonly countries: readonly string[]
  readonly value: DrawFilters
  readonly onChange: (filters: DrawFilters) => void
}

/** What the draw must respect. Everything is optional. */
export function MovieFilters({ genres, countries, value, onChange }: MovieFiltersProps) {
  const { lang, t } = useLanguage()
  const set = (key: keyof DrawFilters, raw: string) =>
    onChange({ ...value, [key]: raw === "" ? undefined : key === "maxRuntime" ? Number(raw) : raw })

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      <Select label="Genre" value={value.genre ?? ""} onChange={(e) => set("genre", e.target.value)}>
        <option value="">{t("Tous", "All")}</option>
        {sortedByLabel(genres, genreLabel, lang).map((g) => (
          <option key={g} value={g}>{genreLabel(g, lang)}</option>
        ))}
      </Select>
      <Select label={t("Pays", "Country")} value={value.country ?? ""} onChange={(e) => set("country", e.target.value)}>
        <option value="">{t("Tous", "All")}</option>
        {sortedByLabel(countries, countryLabel, lang).map((c) => (
          <option key={c} value={c}>{countryLabel(c, lang)}</option>
        ))}
      </Select>
      <Select label={t("Durée", "Length")} value={value.maxRuntime ?? ""} onChange={(e) => set("maxRuntime", e.target.value)}>
        <option value="">{t("Toutes", "Any")}</option>
        {RUNTIMES.map((r) => (
          <option key={r.value} value={r.value}>{t<string>(r.label[0], r.label[1])}</option>
        ))}
      </Select>
      <Select label={t("Époque", "Decade")} value={value.decade ?? ""} onChange={(e) => set("decade", e.target.value)}>
        <option value="">{t("Toutes", "Any")}</option>
        {DECADES.map((d) => (
          <option key={d} value={d}>{t(`Années ${d}`, `${d}s`)}</option>
        ))}
      </Select>
    </div>
  )
}
