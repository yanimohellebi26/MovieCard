import Link from "next/link"
import { getLanguage } from "@/lib/i18n/server"
import { sections, type Section } from "./sections"

function FooterList({ section }: { readonly section: Section }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{section.label}</h2>
      <ul className="mt-2 flex flex-wrap gap-x-5 text-sm text-muted">
        {section.links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="inline-block py-1.5 hover:text-foreground hover:underline underline-offset-4">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export async function Footer() {
  const { t } = await getLanguage()
  const { learn, collection } = sections(t)
  return (
    <footer className="border-t border-rule bg-card-bg">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_1.4fr_1fr]">
        <div>
          <p className="poster-type text-2xl">MovieCard</p>
          <p className="mt-2 text-sm text-muted">
            {t("341 films du cinéma mondial, de 1920 à aujourd'hui", "341 films from world cinema, from 1920 to today")}
          </p>
        </div>
        <FooterList section={learn} />
        <FooterList section={collection} />
        <p className="text-xs leading-relaxed text-muted md:col-span-3">
          {t(
            "Affiches et photos : TMDB. Ce site utilise l'API de TMDB sans être approuvé ni certifié par TMDB.",
            "Posters and stills: TMDB. This site uses the TMDB API but is not endorsed or certified by TMDB."
          )}{" "}
          <Link className="text-link inline-block py-1.5" href="/privacy">{t("Vos données", "Your data")}</Link>
          {" · "}
          <a className="text-link inline-block py-1.5" href="https://github.com/yanimohellebi26/MovieCard">
            {t("Code source", "Source code")}
          </a>
        </p>
      </div>
    </footer>
  )
}
