import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getMovieById, getMoviesByIds } from "@/lib/supabase/queries/movies"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"
import { getConnectionsForMovie } from "@/lib/supabase/queries/connections"
import { genreLabel, joinLabels } from "@/lib/labels"
import { MovieDetails } from "@/components/movie/movie-details"
import { WatchButton } from "./watch-button"
import type { PreWatchContext, FilmConnection, Movie } from "@/types"

interface MoviePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const movie = await getMovieById(supabase, id)

  if (!movie) {
    return { title: "Film introuvable — MovieCard" }
  }

  const title = `${movie.title} (${movie.year}) — MovieCard`
  const description = movie.synopsis
    ? movie.synopsis.slice(0, 160)
    : `${movie.title} de ${movie.director} (${movie.year}) — ${joinLabels(movie.genre ?? [], genreLabel)}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "video.movie",
      ...(movie.poster_url ? { images: [{ url: movie.poster_url, width: 500, height: 750 }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(movie.poster_url ? { images: [movie.poster_url] } : {}),
    },
  }
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params
  const supabase = await createClient()

  const movie = await getMovieById(supabase, id)
  if (!movie) notFound()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch all enrichment data in parallel
  const [userMovie, connectionsRaw, directorRow, journeyStepsData] = await Promise.all([
    user ? getUserMovie(supabase, user.id, movie.id) : Promise.resolve(null),
    getConnectionsForMovie(supabase, movie.id).catch(() => [] as FilmConnection[]),
    Promise.resolve(supabase.from("directors").select("slug").eq("name", movie.director).single()).then(r => r.data).catch(() => null),
    Promise.resolve(supabase.from("journey_steps").select("journey_id").eq("movie_id", movie.id)).then(r => r.data ?? []).catch(() => []),
  ])

  // Resolve connections to movies
  const linkedMovieIds = connectionsRaw
    .map((c) => c.source_movie_id === movie.id ? c.target_movie_id : c.source_movie_id)
    .filter((id) => id !== movie.id)
  const linkedMovies = linkedMovieIds.length > 0
    ? await getMoviesByIds(supabase, [...new Set(linkedMovieIds)])
    : []
  const linkedMovieMap = new Map(linkedMovies.map((m) => [m.id, m]))

  const connections = connectionsRaw
    .map((c) => {
      const linkedId = c.source_movie_id === movie.id ? c.target_movie_id : c.source_movie_id
      const linkedMovie = linkedMovieMap.get(linkedId)
      if (!linkedMovie) return null
      return { connection: c, linkedMovie }
    })
    .filter((x): x is { connection: FilmConnection; linkedMovie: Movie } => x !== null)

  // Resolve journey info
  const journeyIds = [...new Set(journeyStepsData.map((s: { journey_id: string }) => s.journey_id))]
  let journeyInfo: { slug: string; title_fr: string }[] = []
  if (journeyIds.length > 0) {
    const { data: journeys } = await supabase
      .from("journeys")
      .select("slug, title_fr")
      .in("id", journeyIds)
    journeyInfo = journeys ?? []
  }

  // Parse pre-watch context
  const preWatchContext = (movie as unknown as Record<string, unknown>).pre_watch_context as PreWatchContext | null

  const hasWatched = userMovie?.status === "watched"

  return (
    <div className="min-h-[calc(100vh-10rem)] relative">
      {/* Backdrop */}
      {movie.backdrop_url && (
        <div className="absolute inset-x-0 top-0 h-[400px] overflow-hidden">
          <img
            src={movie.backdrop_url}
            alt=""
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--background)]/80 to-[var(--background)]" />
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        <MovieDetails
          movie={movie}
          userMovie={userMovie}
          preWatchContext={preWatchContext}
          connections={connections}
          directorSlug={directorRow?.slug ?? null}
          journeyInfo={journeyInfo}
        />

        {/* Action buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          {!hasWatched && user && (
            <WatchButton movieId={movie.id} movie={movie} currentStatus={userMovie?.status} />
          )}

          {hasWatched && (
            <Link
              href={`/movie/${movie.id}/review`}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition-opacity"
            >
              {userMovie?.rating ? "Modifier mon avis" : "Donner mon avis"}
            </Link>
          )}

          {!user && (
            <Link
              href={`/login?redirect=/movie/${movie.id}`}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition-opacity"
            >
              Se connecter pour suivre ce film
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
