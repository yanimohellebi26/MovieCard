import type { Metadata } from "next"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { FilmGrid, FilmPrint } from "@/components/movie/film-print"
import { getCatalogue } from "@/lib/catalogue"
import { getActiveChallenges, getPastChallenges, getUserChallenges } from "@/lib/supabase/queries/challenges"
import { createClient } from "@/lib/supabase/server"
import { formatDate } from "@/lib/utils/format"

export const metadata: Metadata = {
  title: "Défis, MovieCard",
  description: "Des listes de films autour d'un thème.",
}

export default async function ChallengesPage() {
  const supabase = await createClient()
  const [active, past, films, { data: auth }] = await Promise.all([
    getActiveChallenges(supabase).catch(() => []),
    getPastChallenges(supabase).catch(() => []),
    getCatalogue(),
    supabase.auth.getUser(),
  ])
  const filmById = new Map(films.map((f) => [f.id, f]))

  const [progress, seen] = auth.user
    ? await Promise.all([
        getUserChallenges(supabase, auth.user.id).catch(() => []),
        supabase.from("user_movies").select("movie_id").eq("user_id", auth.user.id).eq("status", "watched"),
      ])
    : [[], { data: [] }]
  const watched = new Set((seen.data ?? []).map((row) => row.movie_id as string))

  const groups = [
    { title: "En cours", challenges: active, ended: false },
    { title: "Terminés, toujours faisables", challenges: past, ended: true },
  ].filter((g) => g.challenges.length > 0)

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title="Défis">
          <p>Des listes de films autour d&apos;un thème. Chaque film vu compte, même après la date de fin.</p>
        </PageTitle>
        {groups.length === 0 && (
          <Notice title="Aucun défi pour l'instant">
            <p>Les parcours proposent aussi des films à voir dans un ordre choisi.</p>
          </Notice>
        )}
        {groups.map((group) => (
          <section key={group.title} className="mb-16">
            <h2 className="poster-type mb-6 text-3xl text-muted">{group.title}</h2>
            <div className="space-y-14">
              {group.challenges.map((challenge) => {
                const done = new Set(progress.find((p) => p.challenge_id === challenge.id)?.completed_movie_ids ?? [])
                const isDone = (id: string) => watched.has(id) || done.has(id)
                const count = challenge.movie_ids.filter(isDone).length
                return (
                  <article key={challenge.id} className="border-t border-rule pt-5">
                    <h3 className="poster-type text-4xl">{challenge.title_fr}</h3>
                    <p className="mt-2 max-w-2xl leading-relaxed text-muted">{challenge.description}</p>
                    <p className="mb-6 mt-2 text-sm">
                      {group.ended ? "Terminé le" : "Jusqu'au"} {formatDate(challenge.ends_at)}
                      {auth.user ? `. ${count} ${count > 1 ? "films vus" : "film vu"} sur ${challenge.movie_ids.length}.` : ""}
                    </p>
                    <FilmGrid>
                      {challenge.movie_ids.map((id) => {
                        const film = filmById.get(id)
                        return film ? (
                          <FilmPrint key={id} film={film} number={film.number} note={isDone(id) ? "Vu" : undefined} />
                        ) : null
                      })}
                    </FilmGrid>
                  </article>
                )
              })}
            </div>
          </section>
        ))}
      </Page>
    </>
  )
}
