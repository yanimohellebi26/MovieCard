"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Search, Film, Users, BookOpen, GraduationCap, Route, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { withAccents } from "@/lib/accents"
import { periodLabel } from "@/lib/labels"
import { cn } from "@/lib/utils/cn"

interface SearchResult {
  readonly type: "movie" | "director" | "movement" | "glossary" | "journey"
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly href: string
}

const TYPE_CONFIG = {
  movie: { label: "Films", icon: Film },
  director: { label: "Réalisateurs", icon: Users },
  movement: { label: "Mouvements", icon: BookOpen },
  glossary: { label: "Glossaire", icon: GraduationCap },
  journey: { label: "Parcours", icon: Route },
} as const

export function SearchClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get("q") ?? ""
  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState<readonly SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [filterType, setFilterType] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const performSearch = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([])
      return
    }

    setLoading(true)
    const supabase = createClient()
    const searchResults: SearchResult[] = []
    const pattern = `%${q}%`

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
        subtitle: `${m.director} · ${m.year}`,
        href: `/movie/${m.id}`,
      })
    }

    for (const d of directors.data ?? []) {
      searchResults.push({
        type: "director",
        id: d.id,
        title: d.name,
        subtitle: (d.nationality as string[])?.join(", ") ?? "",
        href: `/directors/${d.slug}`,
      })
    }

    for (const m of movements.data ?? []) {
      searchResults.push({
        type: "movement",
        id: m.id,
        title: m.name_fr,
        subtitle: periodLabel(m.period),
        href: `/movements/${m.slug}`,
      })
    }

    for (const g of glossary.data ?? []) {
      searchResults.push({
        type: "glossary",
        id: g.id,
        title: g.term_fr,
        subtitle: "Terme du glossaire",
        href: `/glossary?search=${encodeURIComponent(g.term_fr)}`,
      })
    }

    for (const j of journeys.data ?? []) {
      searchResults.push({
        type: "journey",
        id: j.id,
        title: withAccents(j.title_fr),
        subtitle: "Parcours",
        href: `/journeys/${j.slug}`,
      })
    }

    setResults(searchResults)
    setLoading(false)
  }, [])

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

  const filteredResults = filterType
    ? results.filter((r) => r.type === filterType)
    : results

  // Group results by type
  const grouped = new Map<string, SearchResult[]>()
  for (const r of filteredResults) {
    const list = grouped.get(r.type) ?? []
    list.push(r)
    grouped.set(r.type, list)
  }

  return (
    <div>
      {/* Search input */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Un film, un nom, un mouvement, un terme"
          className="w-full pl-12 pr-12 py-4 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted)]/50 focus:outline-none focus:border-[var(--accent)]/40 text-lg"
          autoFocus
        />
        {query && (
          <button
            aria-label="Effacer la recherche"
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Type filters */}
      {results.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setFilterType(null)}
            className={cn(
              "px-3 py-1 text-xs rounded-full border transition-colors",
              !filterType
                ? "bg-[var(--accent)] text-black border-[var(--accent)]"
                : "text-[var(--muted)] border-[var(--card-border)] hover:border-[var(--accent)]/40"
            )}
          >
            Tous ({results.length})
          </button>
          {Object.entries(TYPE_CONFIG).map(([type, config]) => {
            const count = results.filter((r) => r.type === type).length
            if (count === 0) return null
            const Icon = config.icon
            return (
              <button
                key={type}
                onClick={() => setFilterType(filterType === type ? null : type)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-colors",
                  filterType === type
                    ? "bg-[var(--accent)] text-black border-[var(--accent)]"
                    : "text-[var(--muted)] border-[var(--card-border)] hover:border-[var(--accent)]/40"
                )}
              >
                <Icon className="w-3 h-3" />
                {config.label} ({count})
              </button>
            )
          })}
        </div>
      )}

      {/* Results */}
      {loading && (
        <div className="flex items-center gap-2 text-[var(--muted)] py-8">
          <div className="w-4 h-4 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          Recherche…
        </div>
      )}

      {!loading && query.length >= 2 && results.length === 0 && (
        <div className="text-center py-12 text-[var(--muted)]">
          Aucun résultat pour « {query} »
        </div>
      )}

      {!loading && filteredResults.length > 0 && (
        <div className="space-y-6">
          {Array.from(grouped.entries()).map(([type, items]) => {
            const config = TYPE_CONFIG[type as keyof typeof TYPE_CONFIG]
            const Icon = config.icon

            return (
              <div key={type}>
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-[var(--accent)]" />
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">
                    {config.label}
                  </h2>
                  <span className="text-xs text-[var(--muted)]">({items.length})</span>
                </div>

                <div className="space-y-1">
                  {items.map((result) => (
                    <Link
                      key={`${result.type}-${result.id}`}
                      href={result.href}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)]/40 transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors truncate">
                          {result.title}
                        </p>
                        <p className="text-xs text-[var(--muted)] truncate">
                          {result.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Empty state when no query */}
      {!loading && query.length < 2 && (
        <div className="text-center py-12 text-[var(--muted)]">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>Tapez au moins deux lettres.</p>
        </div>
      )}
    </div>
  )
}
