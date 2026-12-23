"use client"

import { useState } from "react"
import { AiNotice } from "@/components/ui/ai-notice"
import { Input, Select } from "@/components/ui/input"
import { DIFFICULTY_LABELS } from "@/lib/labels"
import type { Difficulty, GlossaryCategory, GlossaryTerm } from "@/types"

const CATEGORIES: readonly { readonly key: GlossaryCategory; readonly label: string }[] = [
  { key: "camera", label: "Caméra et cadre" },
  { key: "editing", label: "Montage" },
  { key: "sound", label: "Son" },
  { key: "narrative", label: "Récit" },
  { key: "theory", label: "Théorie" },
  { key: "industry", label: "Métier" },
]

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

interface GlossaryClientProps {
  readonly terms: readonly GlossaryTerm[]
  readonly initialSearch: string
}

export function GlossaryClient({ terms, initialSearch }: GlossaryClientProps) {
  const [search, setSearch] = useState(initialSearch)
  const [difficulty, setDifficulty] = useState<Difficulty | "">("")
  const query = plain(search.trim())

  const found = terms.filter(
    (t) =>
      (!difficulty || t.difficulty === difficulty) &&
      (!query || plain(`${t.term} ${t.term_fr} ${t.definition}`).includes(query))
  )

  return (
    <>
      <div className="mb-10 grid max-w-2xl gap-4 sm:grid-cols-[2fr_1fr] sm:items-end">
        <Input label="Chercher un terme" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select label="Niveau" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}>
          <option value="">Tous</option>
          {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
            <option key={d} value={d}>{DIFFICULTY_LABELS[d]}</option>
          ))}
        </Select>
      </div>

      {found.length === 0 ? (
        <p aria-live="polite">Aucun terme ne correspond. Essayez un mot plus court.</p>
      ) : (
        <div className="sheet space-y-14 p-6 sm:p-10">
          {CATEGORIES.map(({ key, label }) => {
            const items = found.filter((t) => t.category === key)
            if (items.length === 0) return null
            return (
              <section key={key} className="grid gap-x-10 gap-y-3 md:grid-cols-[11rem_1fr]">
                <h2 className="poster-type text-3xl">{label}</h2>
                <dl>
                  {items.map((t) => (
                    <div key={t.id} className="border-t border-rule py-5 first:pt-4">
                      <dt className="font-semibold">
                        {t.term_fr}
                        {t.term !== t.term_fr && (
                          <span lang="en" className="ml-2 font-normal text-muted">{t.term}</span>
                        )}
                      </dt>
                      <dd className="mt-1.5 max-w-[42rem] leading-relaxed">
                        {t.definition}
                        {t.example_description && (
                          <span className="mt-2 block text-[0.9375rem] text-muted">{t.example_description}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )
          })}
          <AiNotice />
        </div>
      )}
    </>
  )
}
