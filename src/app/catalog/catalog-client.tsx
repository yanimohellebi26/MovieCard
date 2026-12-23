"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Filter, X, ChevronDown, Star, Clock, Calendar } from "lucide-react"
import { countryLabel, genreLabel, joinLabels, sortedByLabel } from "@/lib/labels"
import { formatRuntime } from "@/lib/utils/format"
import { cn } from "@/lib/utils/cn"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import type { Movie } from "@/types"

interface CatalogClientProps {
  readonly genres: readonly string[]
  readonly countries: readonly string[]
}

const DECADES = [
  { label: "Années 1920", value: "1920" },
  { label: "Années 1930", value: "1930" },
  { label: "Années 1940", value: "1940" },
  { label: "Années 1950", value: "1950" },
  { label: "Années 1960", value: "1960" },
  { label: "Années 1970", value: "1970" },
  { label: "Années 1980", value: "1980" },
  { label: "Années 1990", value: "1990" },
  { label: "Années 2000", value: "2000" },
  { label: "Années 2010", value: "2010" },
  { label: "Années 2020", value: "2020" },
]

type SortOption = "year_desc" | "year_asc" | "title_asc" | "rating_desc"

const SORT_OPTIONS: readonly { readonly label: string; readonly value: SortOption }[] = [
  { label: "Plus récents", value: "year_desc" },
  { label: "Plus anciens", value: "year_asc" },
  { label: "De A à Z", value: "title_asc" },
  { label: "Meilleure note", value: "rating_desc" },
]

const PAGE_SIZE = 24

export function CatalogClient({ genres, countries }: CatalogClientProps) {
  const [movies, setMovies] = useState<Movie[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const [search, setSearch] = useState("")
  const [genre, setGenre] = useState("")
  const [country, setCountry] = useState("")
  const [decade, setDecade] = useState("")
  const [sort, setSort] = useState<SortOption>("year_desc")
  const [filtersOpen, setFiltersOpen] = useState(false)

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const supabase = createBrowserClient()

  const fetchMovies = useCallback(async (currentPage: number) => {
    setLoading(true)
    try {
      let query = supabase
        .from("movies")
        .select("*", { count: "exact" })

      if (search) {
        query = query.or(
          `title.ilike.%${search}%,original_title.ilike.%${search}%,director.ilike.%${search}%`
        )
      }
      if (genre) {
        query = query.contains("genre", [genre])
      }
      if (country) {
        query = query.contains("country", [country])
      }
      if (decade) {
        const startYear = parseInt(decade, 10)
        query = query.gte("year", startYear).lt("year", startYear + 10)
      }

      switch (sort) {
        case "year_desc":
          query = query.order("year", { ascending: false })
          break
        case "year_asc":
          query = query.order("year", { ascending: true })
          break
        case "title_asc":
          query = query.order("title", { ascending: true })
          break
        case "rating_desc":
          query = query.order("imdb_rating", { ascending: false, nullsFirst: false })
          break
      }

      const from = (currentPage - 1) * PAGE_SIZE
      const to = from + PAGE_SIZE - 1

      const { data, count, error } = await query.range(from, to)

      if (error) throw error
      setMovies((data ?? []) as Movie[])
      setTotalCount(count ?? 0)
    } catch (err) {
      console.error("Failed to fetch movies:", err)
    } finally {
      setLoading(false)
    }
  }, [supabase, search, genre, country, decade, sort])

  useEffect(() => {
    setPage(1)
    fetchMovies(1)
  }, [fetchMovies])

  useEffect(() => {
    if (page > 1) {
      fetchMovies(page)
    }
  }, [page, fetchMovies])

  function handleSearchChange(value: string) {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => {
      setSearch(value)
    }, 300)
  }

  function clearFilters() {
    setSearch("")
    setGenre("")
    setCountry("")
    setDecade("")
    setSort("year_desc")
  }

  const hasFilters = genre || country || decade || search
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  return (
    <div>
      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
        <input
          type="text"
          placeholder="Rechercher un film, un nom"
          defaultValue={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl pl-10 pr-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/50 focus:border-[var(--accent)]/50 transition-all"
        />
      </div>

      {/* Filter bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all",
              filtersOpen
                ? "border-[var(--accent)]/50 text-[var(--accent)] bg-[var(--accent)]/10"
                : "border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--foreground)]/20"
            )}
          >
            <Filter className="w-4 h-4" />
            Filtres
            {hasFilters && (
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
            )}
          </button>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-2 py-1 rounded text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              <X className="w-3 h-3" />
              Effacer
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--muted)]">Trier par</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-2 py-1.5 text-xs text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Expandable filters */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mb-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
              <div>
                <label className="text-xs text-[var(--muted)] mb-1 block">Genre</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                >
                  <option value="">Tous les genres</option>
                  {sortedByLabel(genres, genreLabel).map((g) => (
                    <option key={g} value={g}>{genreLabel(g)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[var(--muted)] mb-1 block">Pays</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                >
                  <option value="">Tous les pays</option>
                  {sortedByLabel(countries, countryLabel).map((c) => (
                    <option key={c} value={c}>{countryLabel(c)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[var(--muted)] mb-1 block">Époque</label>
                <select
                  value={decade}
                  onChange={(e) => setDecade(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                >
                  <option value="">Toutes les époques</option>
                  {DECADES.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results count */}
      <div className="text-xs text-[var(--muted)] mb-4">
        {loading ? "Chargement…" : `${totalCount} film${totalCount !== 1 ? "s" : ""}`}
      </div>

      {/* Movie grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <AnimatePresence mode="popLayout">
          {movies.map((movie, i) => (
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.02, duration: 0.3 }}
            >
              <MovieCard movie={movie} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty state */}
      {!loading && movies.length === 0 && (
        <div className="text-center py-16">
          <p className="text-[var(--muted)] text-lg">Aucun film ne correspond</p>
          <p className="text-[var(--muted)] text-sm mt-1">Retirez un filtre pour élargir la liste.</p>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && movies.length === 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[2/3] bg-[var(--card-bg)] rounded-lg" />
              <div className="mt-2 h-3 bg-[var(--card-bg)] rounded w-3/4" />
              <div className="mt-1 h-2 bg-[var(--card-bg)] rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-2 rounded-lg text-sm border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Précédent
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
              let pageNum: number
              if (totalPages <= 7) {
                pageNum = i + 1
              } else if (page <= 4) {
                pageNum = i + 1
              } else if (page >= totalPages - 3) {
                pageNum = totalPages - 6 + i
              } else {
                pageNum = page - 3 + i
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={cn(
                    "w-8 h-8 rounded-lg text-xs font-medium transition-colors",
                    page === pageNum
                      ? "bg-[var(--accent)] text-black"
                      : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5"
                  )}
                >
                  {pageNum}
                </button>
              )
            })}
          </div>

          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-3 py-2 rounded-lg text-sm border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Suivant
          </button>
        </div>
      )}
    </div>
  )
}

function MovieCard({ movie }: { readonly movie: Movie }) {
  return (
    <Link href={`/movie/${movie.id}`} className="group block">
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] group-hover:border-[var(--accent)]/30 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-[var(--accent)]/5">
        {movie.poster_url ? (
          <Image
            src={movie.poster_url}
            alt={movie.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[var(--muted)]">
            <div className="text-center px-2">
              <div className="text-2xl mb-1">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto text-[var(--card-border)]">
                  <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
                  <polygon points="10 9 16 12 10 15" fill="currentColor" />
                </svg>
              </div>
              <p className="text-[10px] leading-tight">{movie.title}</p>
            </div>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <div className="flex items-center gap-2 text-xs text-white/80">
              {movie.imdb_rating && (
                <span className="flex items-center gap-0.5">
                  <Star className="w-3 h-3 text-[var(--accent)] fill-[var(--accent)]" />
                  {movie.imdb_rating.toFixed(1).replace(".", ",")}
                </span>
              )}
              {movie.runtime && (
                <span className="flex items-center gap-0.5">
                  <Clock className="w-3 h-3" />
                  {formatRuntime(movie.runtime)}
                </span>
              )}
            </div>
            {movie.genre.length > 0 && (
              <p className="text-[10px] text-white/60 mt-1 line-clamp-1">
                {joinLabels(movie.genre.slice(0, 2), genreLabel)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-2">
        <h3 className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
          {movie.title}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <span>{movie.year}</span>
          <span className="text-[var(--card-border)]">/</span>
          <span className="line-clamp-1">{movie.director}</span>
        </div>
      </div>
    </Link>
  )
}
