import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"
import { MovieReviewForm } from "@/components/movie/movie-review-form"
import { MovieUnlockedContent } from "@/components/movie/movie-unlocked-content"

interface ReviewPageProps {
  params: Promise<{ id: string }>
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?redirect=/movie/${id}/review`)
  }

  const movie = await getMovieById(supabase, id)
  if (!movie) notFound()

  const userMovie = await getUserMovie(supabase, user.id, movie.id)

  return (
    <div className="min-h-[calc(100vh-10rem)] max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        {movie.poster_url && (
          <div className="w-16 h-24 rounded-lg overflow-hidden shrink-0">
            <img
              src={movie.poster_url}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div>
          <Link
            href={`/movie/${movie.id}`}
            className="text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 inline-block mr-1" />
            Retour à la fiche
          </Link>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            {movie.title}
          </h1>
          <p className="text-sm text-[var(--muted)]">
            {movie.year} · {movie.director}
          </p>
        </div>
      </div>

      {/* Review form */}
      <section className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          {userMovie?.rating ? "Modifier mon avis" : "Mon avis"}
        </h2>
        <MovieReviewForm
          movieId={movie.id}
          movie={movie}
          initialRating={userMovie?.rating ?? undefined}
          initialComment={userMovie?.comment ?? undefined}
        />
      </section>

      {/* Unlocked content (post-viewing) */}
      {(userMovie?.status === "watched" || userMovie?.rating) && (
        <MovieUnlockedContent movie={movie} />
      )}
    </div>
  )
}
