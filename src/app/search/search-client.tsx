"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n/client"
import { joinLabels, nationalityLabel, periodLabel } from "@/lib/labels"

interface SearchResult {
  readonly type: "movie" | "director" | "movement" | "glossary" | "journey"
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly href: string
}

const TYPES = [
  { type: "movie", fr: "Films", en: "Films" },
  { type: "director", fr: "Réalisateurs", en: "Directors" },
  { type: "movement", fr: "Mouvements", en: "Movements" },
  { type: "glossary", fr: "Glossaire", en: "Glossary" },
  { type: "journey", fr: "Parcours", en: "Journeys" },
] as const

export function SearchClient() {
  const { lang, t } = useLanguage()
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get("q") ?? ""
  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState<readonly SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const performSearch = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([])
      return
    }

    setLoading(true)
    const [{ createClient }, { withAccents }] = await Promise.all([
      import("@/lib/supabase/client"),
      import("@/lib/accents"),
    ])
    const supabase = createClient()
    const searchResults: SearchResult[] = []
    const pattern = `%${q.replace(/[,()%*\\"]/g, " ").trim()}%` // these signs belong to the filter syntax

    // Search all content types in parallel
    const fallback = { data: null as null }
    const [movies, directors, movements, glossary, journeys] = await Promise.all([
      supabase
        .from("movies")
        .select("id, title, director, year")
        .or(`title.ilike.${pattern},original_title.ilike.${pattern},director.ilike.${pattern}`)
        .limit(10),
      Promise.resolve(
        supabase.from("directors").select("id, slug, name, nationality").or(`name.ilike.${pattern}`).limit(5)
      ).catch(() => fallback),
      Promise.resolve(
        supabase.from("movements").select("id, slug, name, name_fr, period").or(`name.ilike.${pattern},name_fr.ilike.${pattern}`).limit(5)
      ).catch(() => fallback),
      Promise.resolve(
        supabase.from("glossary").select("id, term, term_fr, category").or(`term.ilike.${pattern},term_fr.ilike.${pattern}`).limit(5)
      ).catch(() => fallback),
      Promise.resolve(
        supabase.from("journeys").select("id, slug, title, title_fr, category").or(`title.ilike.${pattern},title_fr.ilike.${pattern}`).limit(5)
      ).catch(() => fallback),
    ])

    // Map results
    for (const m of movies.data ?? []) {
      searchResults.push({
        type: "movie",
        id: m.id,
        title: m.title,
        subtitle: `${m.director}, ${m.year}`,
        href: `/movie/${m.id}`,
      })
    }

    for (const d of directors.data ?? []) {
      searchResults.push({
        type: "director",
        id: d.id,
        title: d.name,
        subtitle: joinLabels((d.nationality as string[]) ?? [], nationalityLabel, lang),
        href: `/directors/${d.slug}`,
      })
    }

    for (const m of movements.data ?? []) {
      searchResults.push({
        type: "movement",
        id: m.id,
        title: t(m.name_fr, m.name),
        subtitle: periodLabel(m.period, lang),
        href: `/movements/${m.slug}`,
      })
    }

    for (const g of glossary.data ?? []) {
      searchResults.push({
        type: "glossary",
        id: g.id,
        title: t(g.term_fr, g.term),
        subtitle: t("Terme du glossaire", "Glossary term"),
        href: `/glossary?search=${encodeURIComponent(t(g.term_fr, g.term))}`,
      })
    }

    for (const j of journeys.data ?? []) {
      searchResults.push({
        type: "journey",
        id: j.id,
        title: t(withAccents(j.title_fr), j.title),
        subtitle: t("Parcours", "Journey"),
        href: `/journeys/${j.slug}`,
      })
    }

    setResults(searchResults)
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `t` follows `lang`
  }, [lang])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      performSearch(query)
      // Update URL without navigation
      const url = query ? `/search?q=${encodeURIComponent(query)}` : "/search"
      router.replace(url, { scroll: false })
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, performSearch, router])

  return (
    <>
      <Input
        label={t("Un film, un nom, un mouvement, un terme", "A film, a name, a movement, a term")}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />

      <div className="mt-8" aria-live="polite">
        {loading ? (
          <p className="text-muted">{t("Recherche…", "Searching…")}</p>
        ) : query.length < 2 ? (
          <p className="text-muted">{t("Tapez au moins deux lettres.", "Type at least two letters.")}</p>
        ) : results.length === 0 ? (
          <p className="text-muted">
            {t(
              `Aucun résultat pour « ${query} ». Essayez le titre original, ou seulement le nom de famille.`,
              `Nothing found for “${query}”. Try the original title, or only the last name.`
            )}
          </p>
        ) : (
          <div className="space-y-10">
            {TYPES.map(({ type, fr, en }) => {
              const items = results.filter((r) => r.type === type)
              if (items.length === 0) return null
              return (
                <section key={type}>
                  <h2 className="poster-type mb-2 text-3xl">{t<string>(fr, en)}</h2>
                  <ul>
                    {items.map((item) => (
                      <li key={item.id} className="border-t border-rule">
                        <Link href={item.href} className="group flex flex-wrap items-baseline justify-between gap-x-6 py-3">
                          <span data-titre className="font-semibold group-hover:underline underline-offset-4">{item.title}</span>
                          <span className="text-sm text-muted">{item.subtitle}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
