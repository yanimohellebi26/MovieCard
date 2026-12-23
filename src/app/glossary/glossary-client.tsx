"use client"

import { useState, useMemo } from "react"
import { Search, BookOpen, Camera, Scissors, Volume2, MessageSquare, Lightbulb, Wrench } from "lucide-react"
import { cn } from "@/lib/utils/cn"
import type { GlossaryTerm, GlossaryCategory, Difficulty } from "@/types"

interface Props {
  readonly terms: readonly GlossaryTerm[]
}

const CATEGORY_CONFIG: Record<GlossaryCategory, { label: string; icon: typeof Camera; color: string }> = {
  camera: { label: "Caméra et cadre", icon: Camera, color: "#3b82f6" },
  editing: { label: "Montage", icon: Scissors, color: "#a855f7" },
  sound: { label: "Son", icon: Volume2, color: "#22c55e" },
  narrative: { label: "Narration", icon: MessageSquare, color: "#f59e0b" },
  theory: { label: "Théorie", icon: Lightbulb, color: "#ef4444" },
  industry: { label: "Industrie", icon: Wrench, color: "#64748b" },
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
}

export function GlossaryClient({ terms }: Props) {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<GlossaryCategory | "all">("all")
  const [activeDifficulty, setActiveDifficulty] = useState<Difficulty | "all">("all")
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return terms.filter((t) => {
      if (activeCategory !== "all" && t.category !== activeCategory) return false
      if (activeDifficulty !== "all" && t.difficulty !== activeDifficulty) return false
      if (search) {
        const q = search.toLowerCase()
        return t.term.toLowerCase().includes(q) ||
          t.term_fr.toLowerCase().includes(q) ||
          t.definition.toLowerCase().includes(q)
      }
      return true
    })
  }, [terms, search, activeCategory, activeDifficulty])

  // Group by category for display
  const grouped = useMemo(() => {
    const map = new Map<string, GlossaryTerm[]>()
    for (const t of filtered) {
      const cat = t.category
      if (!map.has(cat)) map.set(cat, [])
      map.get(cat)!.push(t)
    }
    return map
  }, [filtered])

  if (terms.length === 0) {
    return (
      <div className="text-center py-20">
        <BookOpen className="w-12 h-12 text-[var(--accent)] mx-auto mb-3" />
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">Glossaire indisponible</h2>
        <p className="text-[var(--muted)]">La base ne répond pas pour l&apos;instant. Réessayez dans une minute.</p>
      </div>
    )
  }

  return (
    <div>
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
        <input
          type="text"
          placeholder="Rechercher un terme"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl pl-10 pr-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/50 transition-all"
        />
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setActiveCategory("all")}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            activeCategory === "all"
              ? "bg-[var(--accent)] text-black"
              : "bg-[var(--card-bg)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--card-border)]"
          )}
        >
          Tout ({terms.length})
        </button>
        {(Object.entries(CATEGORY_CONFIG) as [GlossaryCategory, typeof CATEGORY_CONFIG[GlossaryCategory]][]).map(([cat, cfg]) => {
          const count = terms.filter((t) => t.category === cat).length
          if (count === 0) return null
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? "all" : cat)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1",
                activeCategory === cat
                  ? "text-black"
                  : "bg-[var(--card-bg)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--card-border)]"
              )}
              style={activeCategory === cat ? { backgroundColor: cfg.color } : undefined}
            >
              <cfg.icon className="w-3 h-3" />
              {cfg.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Difficulty filter */}
      <div className="flex gap-2 mb-6">
        {(["all", "beginner", "intermediate", "advanced"] as const).map((d) => (
          <button
            key={d}
            onClick={() => setActiveDifficulty(d)}
            className={cn(
              "px-2 py-1 rounded text-[10px] font-medium transition-all",
              activeDifficulty === d
                ? "bg-white/10 text-[var(--foreground)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {d === "all" ? "Tous niveaux" : DIFFICULTY_LABELS[d]}
          </button>
        ))}
      </div>

      {/* Results */}
      <p className="text-xs text-[var(--muted)] mb-4">{filtered.length} terme{filtered.length !== 1 ? "s" : ""}</p>

      <div className="space-y-6">
        {Array.from(grouped.entries()).map(([cat, catTerms]) => {
          const cfg = CATEGORY_CONFIG[cat as GlossaryCategory]
          return (
            <section key={cat}>
              <div className="flex items-center gap-2 mb-3">
                <cfg.icon className="w-4 h-4" style={{ color: cfg.color }} />
                <h2 className="text-sm font-bold text-[var(--foreground)]">{cfg.label}</h2>
              </div>

              <div className="space-y-2">
                {catTerms.map((term) => (
                  <button
                    key={term.id}
                    onClick={() => setExpandedTerm(expandedTerm === term.id ? null : term.id)}
                    className="w-full text-left rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] p-4 hover:border-[var(--accent)]/20 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-[var(--foreground)]">{term.term_fr}</span>
                        {term.term !== term.term_fr && (
                          <span lang="en" className="text-xs text-[var(--muted)] ml-2">({term.term})</span>
                        )}
                      </div>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0"
                        style={{
                          color: term.difficulty === "beginner" ? "#22c55e" : term.difficulty === "advanced" ? "#ef4444" : "#f59e0b",
                          backgroundColor: `${term.difficulty === "beginner" ? "#22c55e" : term.difficulty === "advanced" ? "#ef4444" : "#f59e0b"}15`,
                        }}
                      >
                        {DIFFICULTY_LABELS[term.difficulty as Difficulty]}
                      </span>
                    </div>

                    {expandedTerm === term.id ? (
                      <div className="mt-3 space-y-2">
                        <p className="text-sm text-[var(--foreground)] leading-relaxed">
                          {term.definition}
                        </p>
                        {term.example_description && (
                          <p className="text-xs text-[var(--accent)] italic">
                            {term.example_description}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--muted)] mt-1 line-clamp-1">
                        {term.definition}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
