"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils/cn"
import { useAuth } from "@/lib/hooks/use-auth"

const publicLinks = [
  { href: "/", label: "Accueil" },
  { href: "/catalog", label: "Catalogue" },
  { href: "/journeys", label: "Parcours" },
  { href: "/glossary", label: "Glossaire" },
  { href: "/challenges", label: "Défis" },
  { href: "/timeline", label: "Frise" },
  { href: "/today", label: "Aujourd'hui" },
]

const authLinks = [
  { href: "/collection", label: "Collection" },
  { href: "/progress", label: "Progression" },
  { href: "/chat", label: "CinéBot" },
]

export function Navbar() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 30)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const links = user ? [...publicLinks, ...authLinks] : publicLinks

  return (
    <nav className={cn(
      "sticky top-0 z-40 w-full border-b border-[var(--card-border)] backdrop-blur-lg transition-all duration-300 relative",
      scrolled
        ? "bg-[var(--background)]/95 backdrop-blur-xl"
        : "bg-[var(--background)]/80"
    )}>
      {/* Animated accent line */}
      <div className="navbar-accent-line" />

      <div className={cn(
        "mx-auto max-w-6xl flex items-center justify-between px-4 transition-all duration-300",
        scrolled ? "h-12" : "h-16"
      )}>
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className={cn(
            "rounded-lg bg-[var(--accent)]/10 flex items-center justify-center group-hover:bg-[var(--accent)]/20 transition-all duration-300",
            scrolled ? "w-6 h-6" : "w-8 h-8"
          )}>
            <svg width={scrolled ? 12 : 16} height={scrolled ? 12 : 16} viewBox="0 0 24 24" fill="none" className="text-[var(--accent)] transition-all duration-300">
              <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
              <path d="M2 8h20M2 16h20M7 4v16M17 4v16" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
              <polygon points="10 9.5 16 12 10 14.5" fill="currentColor" />
            </svg>
          </span>
          <span className={cn(
            "font-bold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-all duration-300 tracking-tight",
            scrolled ? "text-base" : "text-lg"
          )}>
            Movie<span className="text-[var(--accent)]">Card</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "text-[var(--accent)] bg-[var(--accent)]/10"
                    : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* Right section */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/search"
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
            aria-label="Recherche"
          >
            <Search className="w-4 h-4" />
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                aria-label="Mon profil"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
              >
                <div className={cn(
                  "rounded-full bg-[var(--accent)]/20 flex items-center justify-center text-xs font-bold text-[var(--accent)] transition-all duration-300",
                  scrolled ? "w-6 h-6" : "w-7 h-7"
                )}>
                  {user.email?.[0]?.toUpperCase() ?? "?"}
                </div>
              </Link>
              <button
                onClick={signOut}
                className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                Se déconnecter
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-lg text-sm font-medium border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/40 transition-colors"
            >
              Se connecter
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
          aria-label="Menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {mobileOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-[var(--card-border)]"
          >
            <div className="flex flex-col px-4 py-3 gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "text-[var(--accent)] bg-[var(--accent)]/10"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 pt-2 border-t border-[var(--card-border)]">
                {user ? (
                  <button
                    onClick={() => { signOut(); setMobileOpen(false) }}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    Se déconnecter
                  </button>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--accent)]"
                  >
                    Se connecter
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
