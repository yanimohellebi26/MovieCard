import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AfterWatching } from "@/components/journal/after-watching"
import { Page, PageTitle } from "@/components/layout/page"
import { MovieReviewForm } from "@/components/movie/movie-review-form"
import { MovieUnlockedContent } from "@/components/movie/movie-unlocked-content"
import { getFilmNumbers } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { getAccount } from "@/lib/supabase/account"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Mon avis, MovieCard", "My review, MovieCard") }
}

interface ReviewPageProps {
  params: Promise<{ id: string }>
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { id } = await params
  const [{ t }, { supabase, account }] = await Promise.all([getLanguage(), getAccount()])

  const movie = await getMovieById(supabase, id)
  if (!movie) notFound()
  const [userMovie, numbers] = await Promise.all([
    account ? getUserMovie(supabase, account.id, movie.id) : null,
    getFilmNumbers(),
  ])
  const unlocked = <MovieUnlockedContent movie={movie} />

  return (
    <Page className="max-w-3xl">
      <PageTitle title={t(`Mon avis sur ${movie.title}`, `My review of ${movie.title}`)}>
        <Link href={`/movie/${movie.id}`} className="text-link lone-link">
          {t("Retour à la fiche du film", "Back to the film")}
        </Link>
      </PageTitle>
      <MovieReviewForm
        movie={movie}
        number={numbers.byId[movie.id]}
        total={numbers.total || undefined}
        accountReview={account ? userMovie : undefined}
      />
      {account
        ? userMovie?.status === "watched" && unlocked
        : <AfterWatching filmId={movie.id}>{unlocked}</AfterWatching>}
    </Page>
  )
}
