import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"
import { MovieDetails } from "@/components/movie/movie-details"
import { WatchButton } from "./watch-button"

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
    : `${movie.title} de ${movie.director} (${movie.year}) — ${(movie.genre ?? []).join(", ")}`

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

  let userMovie = null
  if (user) {
    userMovie = await getUserMovie(supabase, user.id, movie.id)
  }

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
        <MovieDetails movie={movie} userMovie={userMovie} />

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
              {userMovie?.rating ? "Edit my review" : "Leave a review"}
            </Link>
          )}

          {!user && (
            <Link
              href={`/login?redirect=/movie/${movie.id}`}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition-opacity"
            >
              Se connecter pour tracker ce film
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
