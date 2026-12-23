import type { Metadata } from "next"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { getCatalogue } from "@/lib/catalogue"
import { createClient } from "@/lib/supabase/server"
import { tmdbImage } from "@/lib/tmdb/image"

export const metadata: Metadata = {
  title: "Apprendre, MovieCard",
  description: "Mouvements, cinéastes, parcours, glossaire et frise du cinéma mondial.",
}

/** A still of the catalogue stands for each section. */
const SECTIONS = [
  {
    href: "/movements", title: "Mouvements", table: "movements", film: "Metropolis",
    text: "De l'expressionnisme allemand à la nouvelle vague roumaine : leur époque, leurs idées, leurs films.",
  },
  {
    href: "/directors", title: "Réalisateurs", table: "directors", film: "Seven Samurai",
    text: "Une page par cinéaste : son style, ses thèmes et ses films au catalogue.",
  },
  {
    href: "/journeys", title: "Parcours", table: "journeys", film: "Cinema Paradiso",
    text: "Des films dans un ordre choisi, avec quelques lignes avant chacun pour savoir quoi regarder.",
  },
  {
    href: "/glossary", title: "Glossaire", table: "glossary", film: "Citizen Kane",
    text: "Les mots du cadre, du montage, du son et du récit, chacun avec un exemple.",
  },
  {
    href: "/timeline", title: "Frise", table: null, film: "2001: A Space Odyssey",
    text: "Tout le catalogue, décennie par décennie, avec les mouvements de chaque époque.",
  },
  {
    href: "/challenges", title: "Défis", table: null, film: "Rocky",
    text: "Des listes de films autour d'un thème. Chaque film vu compte.",
  },
  {
    href: "/today", title: "Aujourd'hui", table: null, film: "Modern Times",
    text: "Ce qui s'est passé à cette date dans l'histoire du cinéma.",
  },
] as const

export default async function LearnPage() {
  const supabase = await createClient()
  const [films, ...counts] = await Promise.all([
    getCatalogue(),
    ...SECTIONS.map(async ({ table }) =>
      table ? (await supabase.from(table).select("id", { count: "exact", head: true })).count : null
    ),
  ])

  return (
    <Page>
      <PageTitle title="Apprendre">
        <p>De quoi situer un film avant de le voir, et savoir lequel regarder ensuite.</p>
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
                    {title}
                    {counts[i] ? <span className="ml-3 text-muted">{counts[i]}</span> : null}
                  </span>
                  <span className="mt-2 block max-w-xl leading-relaxed text-muted">{text}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Page>
  )
}
