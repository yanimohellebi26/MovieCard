import { LEARN_LINKS, COLLECTION_LINKS, type SectionLink } from "./sections"
import Link from "next/link"

function FooterList({ title, links }: { readonly title: string; readonly links: readonly SectionLink[] }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-2 flex flex-wrap gap-x-5 text-sm text-muted">
        {links.map(({ href, label }) => (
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

export function Footer() {
  return (
    <footer className="border-t border-rule bg-card-bg">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_1.4fr_1fr]">
        <div>
          <p className="poster-type text-2xl">MovieCard</p>
          <p className="mt-2 text-sm text-muted">341 films du cinéma mondial, de 1920 à aujourd&apos;hui</p>
        </div>
        <FooterList title="Apprendre" links={LEARN_LINKS} />
        <FooterList title="Ma collection" links={COLLECTION_LINKS} />
        <p className="text-xs leading-relaxed text-muted md:col-span-3">
          Affiches et photos : TMDB. Ce site utilise l&apos;API de TMDB sans être approuvé ni certifié par TMDB.{" "}
          <a className="text-link" href="https://github.com/yanimohellebi26/MovieCard">
            Code source
          </a>
        </p>
      </div>
    </footer>
  )
}
