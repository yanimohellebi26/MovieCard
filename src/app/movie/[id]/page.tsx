import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Page } from "@/components/layout/page"
import { MovieDossier } from "@/components/movie/movie-details"
import { MovieHeading } from "@/components/movie/movie-heading"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { genreLabel, joinLabels } from "@/lib/labels"
import { getUserCardForMovie } from "@/lib/supabase/queries/cards"
import { getConnectionsForMovie } from "@/lib/supabase/queries/connections"
import { getMovieById, getMoviesByIds } from "@/lib/supabase/queries/movies"
import { getUserMovie } from "@/lib/supabase/queries/user-movies"
import { getAccount } from "@/lib/supabase/account"
import { createClient } from "@/lib/supabase/server"
import type { FilmConnection, PreWatchContext } from "@/types"
import { MovieStage, type StageEntry } from "./movie-stage"

interface MoviePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { id } = await params
  const { lang, t } = await getLanguage()
  const movie = await getMovieById(await createClient(), id)
  if (!movie) return { title: t("Film introuvable, MovieCard", "Film not found, MovieCard") }

  const title = `${movie.title} (${movie.year}), MovieCard`
  const genres = joinLabels(movie.genre ?? [], genreLabel, lang)
  const description = t(
    `${movie.title} de ${movie.director}, ${movie.year}. ${genres}. À lire avant et après la séance.`,
    `${movie.title} by ${movie.director}, ${movie.year}. ${genres}. What to know before watching it, and its card.`
  )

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
  const { supabase, account } = await getAccount()

  const movie = await getMovieById(supabase, id)
  if (!movie) notFound()


  const [films, userMovie, ownedCard, links, director, steps] = await Promise.all([
    getCatalogue(),
    account ? getUserMovie(supabase, account.id, movie.id) : null,
    account ? getUserCardForMovie(supabase, account.id, movie.id) : null,
    getConnectionsForMovie(supabase, movie.id).catch(() => [] as FilmConnection[]),
    supabase.from("directors").select("slug").eq("name", movie.director).maybeSingle(),
    supabase.from("journey_steps").select("journey_id").eq("movie_id", movie.id),
  ])

  const linkedId = (c: FilmConnection) => (c.source_movie_id === movie.id ? c.target_movie_id : c.source_movie_id)
  const linkedIds = [...new Set(links.map(linkedId))].filter((other) => other !== movie.id)
  const journeyIds = [...new Set((steps.data ?? []).map((s: { journey_id: string }) => s.journey_id))]

  const [linkedMovies, journeys] = await Promise.all([
    linkedIds.length > 0 ? getMoviesByIds(supabase, linkedIds) : [],
    journeyIds.length > 0 ? supabase.from("journeys").select("slug, title, title_fr").in("id", journeyIds) : { data: [] },
  ])
  const linkedById = new Map(linkedMovies.map((m) => [m.id, m]))
  const connections = links.flatMap((connection) => {
    const linkedMovie = linkedById.get(linkedId(connection))
    return linkedMovie ? [{ connection, linkedMovie }] : []
  })

  // Added after the generated types: see supabase/migrations
  const preWatchContext = (movie as unknown as { pre_watch_context?: PreWatchContext | null }).pre_watch_context ?? null
  const film = films.find((f) => f.id === movie.id)
  const accountEntry: StageEntry | null =
    userMovie && userMovie.status !== "suggested"
      ? {
          status: userMovie.status,
          rating: userMovie.rating,
          card: ownedCard && {
            seed: ownedCard.seed,
            rarity: ownedCard.rarity,
            serial: ownedCard.serial_number,
            createdAt: ownedCard.created_at,
          },
        }
      : null

  return (
    <Page>
      <MovieStage
        film={{
          id: movie.id,
          title: movie.title,
          original_title: movie.original_title,
          year: movie.year,
          director: movie.director,
          country: movie.country,
          genre: movie.genre,
          runtime: movie.runtime,
          poster_url: movie.poster_url,
          backdrop_url: movie.backdrop_url,
          movement: movie.movement,
          imdb_rating: movie.imdb_rating,
          language: movie.language,
          number: film?.number ?? 1,
        }}
        total={films.length || 1}
        accountEntry={account ? accountEntry : undefined}
      >
        <MovieHeading movie={movie} directorSlug={director.data?.slug ?? null} />
      </MovieStage>

      <MovieDossier
        movie={movie}
        preWatchContext={preWatchContext}
        connections={connections}
        journeys={(journeys.data ?? []) as { slug: string; title: string; title_fr: string }[]}
      />
    </Page>
  )
}
