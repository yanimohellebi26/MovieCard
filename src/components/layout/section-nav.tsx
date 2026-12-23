"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils/cn"
import { COLLECTION_LINKS, LEARN_LINKS } from "./sections"

const SECTIONS = {
  learn: { label: "Apprendre", links: LEARN_LINKS },
  collection: { label: "Ma collection", links: COLLECTION_LINKS },
}

/** Pages that belong to the same entry of the main navigation. Scrolls sideways on a phone. */
export function SectionNav({ of }: { readonly of: keyof typeof SECTIONS }) {
  const { label, links } = SECTIONS[of]
  const pathname = usePathname()
  const list = useRef<HTMLUListElement>(null)

  // On a phone the last pages are off screen: bring the current one into view, sideways only.
  useEffect(() => {
    const ul = list.current
    const current = ul?.querySelector<HTMLElement>("[aria-current]")
    if (ul && current) ul.scrollLeft = current.offsetLeft - (ul.clientWidth - current.offsetWidth) / 2
  }, [pathname])

  return (
    <nav aria-label={label} className="border-b border-rule">
      <ul ref={list} className="section-links relative mx-auto flex max-w-6xl gap-5 overflow-x-auto sm:gap-6 px-4 [scrollbar-width:none] sm:px-6">
        {links.map(({ href, label: text }) => {
          const current = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "block whitespace-nowrap border-b-2 py-3 text-sm transition-colors",
                  current ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground"
                )}
              >
                {text}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
