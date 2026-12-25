import type { Metadata } from "next"
import { SeenCount, SeenNote } from "@/components/journal/seen"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { FilmGrid, FilmPrint } from "@/components/movie/film-print"
import { getCatalogue } from "@/lib/catalogue"
import { getReader } from "@/lib/english"
import { getLanguage } from "@/lib/i18n/server"
import { getAccount } from "@/lib/supabase/account"
import { getActiveChallenges, getPastChallenges } from "@/lib/supabase/queries/challenges"
import { getUserMovies } from "@/lib/supabase/queries/user-movies"
import { formatDate } from "@/lib/utils/format"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Défis, MovieCard", "Challenges, MovieCard"),
    description: t(
      "Des listes de films autour d'un thème.",
      "Lists of films around a theme."
    ),
  }
}

export default async function ChallengesPage() {
  const [{ lang, t }, { supabase, account }, films] = await Promise.all([getLanguage(), getAccount(), getCatalogue()])
  const [active, past, watched] = await Promise.all([
    getActiveChallenges(supabase).catch(() => []),
    getPastChallenges(supabase).catch(() => []),
    account ? getUserMovies(supabase, account.id, "watched") : null,
  ])
  const read = await getReader("learn", lang)
  const filmById = new Map(films.map((f) => [f.id, f]))
  const accountSeen = watched?.map((um) => um.movie_id) ?? null

  const groups = [
    { title: t("En cours", "Open"), challenges: active, ended: false },
    { title: t("Terminés, toujours faisables", "Closed, still doable"), challenges: past, ended: true },
  ].filter((g) => g.challenges.length > 0)

  return (
    <>
      <SectionNav of="learn" />
      <Page>
        <PageTitle title={t("Défis", "Challenges")}>
          <p>
            {t(
              "Des listes de films autour d'un thème. Chaque film vu compte, même après la date de fin.",
              "Lists of films around a theme. Every film you watch counts, even after the closing date."
            )}
          </p>
        </PageTitle>
        {groups.length === 0 && (
          <Notice title={t("Aucun défi pour l'instant", "No challenge for now")}>
            <p>
              {t(
                "Les parcours proposent aussi des films à voir dans un ordre choisi.",
                "Journeys also offer films to watch in a chosen order."
              )}
            </p>
          </Notice>
        )}
        {groups.map((group) => (
          <section key={group.title} className="mb-16">
            <h2 className="poster-type mb-6 text-3xl text-muted">{group.title}</h2>
            <div className="space-y-14">
              {group.challenges.map((challenge) => {
                const date = formatDate(challenge.ends_at, lang)
                return (
                  <article key={challenge.id} className="border-t border-rule pt-5">
                    <h3 className="poster-type text-4xl">{t(challenge.title_fr, challenge.title)}</h3>
                    <p className="mt-2 max-w-2xl leading-relaxed text-muted" {...read(challenge.description)} />
                    <p className="mb-6 mt-2 text-sm">
                      {group.ended ? t(`Terminé le ${date}`, `Closed on ${date}`) : t(`Jusqu'au ${date}`, `Until ${date}`)}.
                      <SeenCount accountSeen={accountSeen} filmIds={challenge.movie_ids} />
                    </p>
                    <FilmGrid>
                      {challenge.movie_ids.map((id) => {
                        const film = filmById.get(id)
                        return film ? (
                          <FilmPrint key={id} film={film} number={film.number} note={<SeenNote accountSeen={accountSeen} filmId={id} />} />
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
