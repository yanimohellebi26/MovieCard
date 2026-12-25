import type { Metadata } from "next"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { createClient } from "@/lib/supabase/server"
import { tmdbImage } from "@/lib/tmdb/image"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Apprendre, MovieCard", "Learn, MovieCard"),
    description: t(
      "Mouvements, cinéastes, parcours, glossaire et frise du cinéma mondial.",
      "Movements, directors, journeys, glossary and timeline of world cinema."
    ),
  }
}

/** A still of the catalogue stands for each section. */
const SECTIONS = [
  {
    href: "/movements", title: ["Mouvements", "Movements"], table: "movements", film: "Metropolis",
    text: [
      "De l'expressionnisme allemand à la nouvelle vague roumaine : leur époque, leurs idées, leurs films.",
      "From German Expressionism to the Romanian New Wave: their era, their ideas, their films.",
    ],
  },
  {
    href: "/directors", title: ["Réalisateurs", "Directors"], table: "directors", film: "Seven Samurai",
    text: [
      "Une page par cinéaste : son style, ses thèmes et ses films au catalogue.",
      "One page per director: their style, their themes and their films in the catalog.",
    ],
  },
  {
    href: "/journeys", title: ["Parcours", "Journeys"], table: "journeys", film: "Cinema Paradiso",
    text: [
      "Des films dans un ordre choisi, avec quelques lignes avant chacun pour savoir quoi regarder.",
      "Films in a chosen order, with a few lines before each one on what to look for.",
    ],
  },
  {
    href: "/glossary", title: ["Glossaire", "Glossary"], table: "glossary", film: "Citizen Kane",
    text: [
      "Les mots du cadre, du montage, du son et du récit, chacun avec un exemple.",
      "The words of framing, editing, sound and storytelling, each with an example.",
    ],
  },
  {
    href: "/timeline", title: ["Frise", "Timeline"], table: null, film: "2001: A Space Odyssey",
    text: [
      "Tout le catalogue, décennie par décennie, avec les mouvements de chaque époque.",
      "The whole catalog, decade by decade, with the movements of each era.",
    ],
  },
  {
    href: "/challenges", title: ["Défis", "Challenges"], table: null, film: "Rocky",
    text: [
      "Des listes de films autour d'un thème. Chaque film vu compte.",
      "Lists of films around a theme. Every film you watch counts.",
    ],
  },
  {
    href: "/today", title: ["Aujourd'hui", "Today"], table: null, film: "Modern Times",
    text: [
      "Ce qui s'est passé à cette date dans l'histoire du cinéma.",
      "What happened on this date in the history of cinema.",
    ],
  },
] as const

export default async function LearnPage() {
  const { t } = await getLanguage()
  const supabase = await createClient()
  const [films, ...counts] = await Promise.all([
    getCatalogue(),
    ...SECTIONS.map(async ({ table }) =>
      table ? (await supabase.from(table).select("id", { count: "exact", head: true })).count : null
    ),
  ])

  return (
    <Page>
      <PageTitle title={t("Apprendre", "Learn")}>
        <p>
          {t(
            "De quoi situer un film avant de le voir, et savoir lequel regarder ensuite.",
            "What to know about a film before watching it, and which one to watch next."
          )}
        </p>
      </PageTitle>
      <ul>
        {SECTIONS.map(({ href, title, text, film: filmTitle }, i) => {
          const still = films.find((f) => f.title === filmTitle)?.backdrop_url ?? films[i * 40]?.backdrop_url
          return (
            <li key={href} className="border-t border-rule last:border-b">
              <Link href={href} className="group grid items-center gap-x-8 gap-y-4 py-6 sm:grid-cols-[13rem_1fr]">
                <span className="block aspect-[16/9] max-w-sm bg-paper p-1.5 sm:max-w-none">
                  {still && (
                    <img src={tmdbImage(still, "w780")} alt="" loading="lazy" className="size-full object-cover grayscale" />
                  )}
                </span>
                <span>
                  <span className="poster-type block text-4xl group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                    {t<string>(title[0], title[1])}
                    {counts[i] ? <span className="ml-3 text-muted">{counts[i]}</span> : null}
                  </span>
                  <span className="mt-2 block max-w-xl leading-relaxed text-muted">{t<string>(text[0], text[1])}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Page>
  )
}
