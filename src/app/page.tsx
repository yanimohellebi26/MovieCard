import Link from "next/link"
import { RARITIES, RARITY_WEIGHTS } from "@/lib/card-engine/constants"
import { PRINT_BY_RARITY, PRINT_LABELS } from "@/lib/card-engine/design"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { tmdbImage } from "@/lib/tmdb/image"
import { filmOfTheDay } from "@/lib/tonight"
import { Tonight } from "./tonight"

const unique = (values: readonly string[]) => [...new Set(values)]

export default async function Home() {
  const [{ lang, t }, films] = await Promise.all([getLanguage(), getCatalogue()])
  const film = filmOfTheDay(films, new Date())

  return (
    <>
      <Tonight
        first={film}
        total={films.length}
        genres={unique(films.flatMap((f) => f.genre))}
        countries={unique(films.flatMap((f) => f.country))}
      />

      {film?.backdrop_url && (
        <section className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="poster-type text-4xl sm:text-5xl">{t("Cinq tirages pour un même film", "Five prints of the same film")}</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted">
              {t(
                "Chaque film vu donne une carte, comme les photos d'exploitation punaisées dans les halls de cinéma. Le sort décide du tirage : plus il a demandé de travail, plus il est rare.",
                "Every film you watch gives you a card, like the stills once pinned up in cinema lobbies. Chance decides the print: the more work it took, the rarer it is."
              )}
            </p>
            <ol className="mt-9 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {RARITIES.map((rarity) => (
                <li key={rarity}>
                  <PrintSample still={tmdbImage(film.backdrop_url!, "w780")} rarity={rarity} />
                  <p className="mt-3 text-[0.9375rem] font-semibold">{PRINT_LABELS[lang][rarity]}</p>
                  <p className="text-sm text-muted">{t(`${RARITY_WEIGHTS[rarity]} cartes sur 100`, `${RARITY_WEIGHTS[rarity]} cards in 100`)}</p>
                </li>
              ))}
            </ol>
            <Link href="/example" className="text-link mt-9 inline-block py-2">
              {t("Voir une collection d'exemple, déjà commencée", "See an example collection, already under way")}
            </Link>
          </div>
        </section>
      )}
    </>
  )
}

function PrintSample({ still, rarity }: { readonly still: string; readonly rarity: (typeof RARITIES)[number] }) {
  const print = PRINT_BY_RARITY[rarity]
  return (
    <div className="print-sample">
      <div className="lobby-picture" data-print={print}>
        <img src={still} alt="" loading="lazy" className="object-cover" />
        {print.startsWith("hand-tinted") && <div className="lobby-tint lobby-tint-sample" />}
      </div>
    </div>
  )
}
