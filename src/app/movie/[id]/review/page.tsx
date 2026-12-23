import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Page, PageTitle } from "@/components/layout/page"
import { MovieReviewForm } from "@/components/movie/movie-review-form"
import { MovieUnlockedContent } from "@/components/movie/movie-unlocked-content"
import { getFilmNumbers } from "@/lib/catalogue"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Mon avis, MovieCard" }

interface ReviewPageProps {
  params: Promise<{ id: string }>
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/login?redirect=/movie/${id}/review`)

  const movie = await getMovieById(supabase, id)
  if (!movie) notFound()
  const [userMovie, numbers] = await Promise.all([getUserMovie(supabase, user.id, movie.id), getFilmNumbers()])

  return (
    <Page className="max-w-3xl">
      <PageTitle title={`Mon avis sur ${movie.title}`}>
        <Link href={`/movie/${movie.id}`} className="text-link">Retour à la fiche du film</Link>
      </PageTitle>
      <MovieReviewForm
        movie={movie}
        number={numbers.byId[movie.id]}
        total={numbers.total || undefined}
        initialRating={userMovie?.rating ?? undefined}
        initialComment={userMovie?.comment ?? undefined}
      />
      {userMovie?.status === "watched" && <MovieUnlockedContent movie={movie} />}
    </Page>
  )
}
