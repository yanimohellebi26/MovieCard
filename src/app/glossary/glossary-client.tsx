"use client"

import { useState } from "react"
import { AiNotice } from "@/components/ui/ai-notice"
import { Input, Select } from "@/components/ui/input"
import type { ReadText } from "@/lib/english"
import { useLanguage } from "@/lib/i18n/client"
import { DIFFICULTY_LABELS } from "@/lib/labels"
import type { Difficulty, GlossaryCategory, GlossaryTerm } from "@/types"

const CATEGORIES: readonly { readonly key: GlossaryCategory; readonly fr: string; readonly en: string }[] = [
  { key: "camera", fr: "Caméra et cadre", en: "Camera and framing" },
  { key: "editing", fr: "Montage", en: "Editing" },
  { key: "sound", fr: "Son", en: "Sound" },
  { key: "narrative", fr: "Récit", en: "Storytelling" },
  { key: "theory", fr: "Théorie", en: "Theory" },
  { key: "industry", fr: "Métier", en: "Trade" },
]

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** A term whose texts are already in the language of the page. */
export interface GlossaryEntry extends Pick<GlossaryTerm, "id" | "term" | "term_fr" | "category" | "difficulty"> {
  readonly definition: ReadText
  readonly example: ReadText | null
}

interface GlossaryClientProps {
  readonly terms: readonly GlossaryEntry[]
  readonly initialSearch: string
}

export function GlossaryClient({ terms, initialSearch }: GlossaryClientProps) {
  const { t } = useLanguage()
  const [search, setSearch] = useState(initialSearch)
  const [difficulty, setDifficulty] = useState<Difficulty | "">("")
  const query = plain(search.trim())

  const found = terms.filter(
    (item) =>
      (!difficulty || item.difficulty === difficulty) &&
      (!query || plain(`${item.term} ${item.term_fr} ${item.definition.children}`).includes(query))
  )

  return (
    <>
      <div className="mb-10 grid max-w-2xl gap-4 sm:grid-cols-[2fr_1fr] sm:items-end">
        <Input label={t("Chercher un terme", "Find a term")} type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select label={t("Niveau", "Level")} value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}>
          <option value="">{t("Tous", "All")}</option>
          {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
            <option key={d} value={d}>{t<string>(DIFFICULTY_LABELS[d][0], DIFFICULTY_LABELS[d][1])}</option>
          ))}
        </Select>
      </div>

      {found.length === 0 ? (
        <p aria-live="polite">{t("Aucun terme ne correspond. Essayez un mot plus court.", "No term matches. Try a shorter word.")}</p>
      ) : (
        <div className="sheet space-y-14 p-6 sm:p-10">
          {CATEGORIES.map(({ key, fr, en }) => {
            const items = found.filter((item) => item.category === key)
            if (items.length === 0) return null
            return (
              <section key={key} className="grid gap-x-10 gap-y-3 md:grid-cols-[11rem_1fr]">
                <h2 className="poster-type text-3xl">{t(fr, en)}</h2>
                <dl>
                  {items.map((item) => (
                    <div key={item.id} className="border-t border-rule py-5 first:pt-4">
                      <dt className="font-semibold">
                        {t(item.term_fr, item.term)}
                        {item.term !== item.term_fr && (
                          <span lang={t("en", "fr")} className="ml-2 font-normal text-muted">{t(item.term, item.term_fr)}</span>
                        )}
                      </dt>
                      <dd className="mt-1.5 max-w-[42rem] leading-relaxed">
                        <span {...item.definition} />
                        {item.example && <span className="mt-2 block text-[0.9375rem] text-muted" {...item.example} />}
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
