"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Clapperboard, Images, LayoutGrid, MessageCircle, Search, User } from "lucide-react"
import { cn } from "@/lib/utils/cn"
import { useLanguage } from "@/lib/i18n/client"
import { LanguageSwitch } from "./language-switch"

/** The five entries of the site. Every other page is reached from one of them. */
const NAV_ENTRIES = [
  { href: "/", label: ["Ce soir", "Tonight"], icon: Clapperboard, pages: [] },
  { href: "/catalog", label: ["Catalogue", "Catalog"], icon: LayoutGrid, pages: ["/movie", "/search"] },
  {
    href: "/apprendre",
    label: ["Apprendre", "Learn"],
    icon: BookOpen,
    pages: ["/movements", "/directors", "/journeys", "/glossary", "/timeline", "/challenges", "/today"],
  },
  { href: "/collection", label: ["Ma collection", "My collection"], icon: Images, pages: ["/progress", "/recap", "/example"] },
  { href: "/chat", label: ["CinéBot", "CinéBot"], icon: MessageCircle, pages: [] },
] as const

/** `signedIn` comes from the server: the browser does not load the database client to know it. */
export function Navbar({ signedIn }: { readonly signedIn: boolean }) {
  const pathname = usePathname()
  const { t } = useLanguage()

  const isCurrent = (entry: (typeof NAV_ENTRIES)[number]) =>
    pathname === entry.href || entry.pages.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-rule bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          <Link href="/" className="poster-type flex h-full items-center text-[1.75rem] text-foreground" aria-label={t("MovieCard, accueil", "MovieCard, home")}>
            MovieCard
          </Link>

          <nav aria-label={t("Navigation principale", "Main navigation")} className="hidden md:block">
            <ul className="flex items-center gap-7">
              {NAV_ENTRIES.map((entry) => (
                <li key={entry.href}>
                  <Link
                    href={entry.href}
                    aria-current={isCurrent(entry) ? "page" : undefined}
                    className={cn(
                      "block border-b-2 pt-[18px] pb-4 text-[0.9375rem] transition-colors",
                      isCurrent(entry)
                        ? "border-foreground font-semibold text-foreground"
                        : "border-transparent text-muted hover:text-foreground"
                    )}
                  >
                    {t<string>(entry.label[0], entry.label[1])}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center">
            <LanguageSwitch />
            <Link
              href="/search"
              aria-label={t("Rechercher", "Search")}
              className="grid size-11 place-items-center text-muted transition-colors hover:text-foreground"
            >
              <Search className="size-5" aria-hidden="true" />
            </Link>
            <Link
              href="/profile"
              aria-label={signedIn ? t("Mon compte", "My account") : t("Mes données", "My data")}
              className="-mr-3 grid size-11 place-items-center text-muted transition-colors hover:text-foreground"
            >
              <User className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <nav
        aria-label={t("Navigation principale", "Main navigation")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-card-bg pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid h-[3.75rem] grid-cols-5">
          {NAV_ENTRIES.map((entry) => (
            <li key={entry.href}>
              <Link
                href={entry.href}
                aria-current={isCurrent(entry) ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 whitespace-nowrap text-[0.6875rem]",
                  isCurrent(entry) ? "font-semibold text-foreground shadow-[inset_0_2px_0_var(--foreground)]" : "text-muted"
                )}
              >
                <entry.icon className="size-5" aria-hidden="true" />
                {t<string>(entry.label[0], entry.label[1])}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
