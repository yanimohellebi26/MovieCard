"use client"

import Link from "next/link"
import { useLanguage } from "@/lib/i18n/client"
import { watchedEntries } from "@/lib/journal/journal"
import { useJournal } from "@/lib/journal/store"
import { EraseButton } from "./erase-button"
import { NotKept } from "./not-kept"

/** What this browser keeps, and the way to remove it. */
export function DeviceData() {
  const { t } = useLanguage()
  const journal = useJournal()
  const count = (n: number | undefined) => (journal ? n : "")

  const rows = [
    { href: "/progress", label: t("Films vus", "Films watched"), value: count(watchedEntries(journal ?? []).length) },
    { href: "/collection", label: t("Cartes", "Cards"), value: count(journal?.filter((e) => e.card).length) },
    { href: "/progress", label: t("Notes", "Ratings"), value: count(journal?.filter((e) => e.rating).length) },
  ]

  return (
    <>
      <NotKept />
      <ul className="mb-8">
        {rows.map(({ href, label, value }) => (
          <li key={label} className="border-t border-rule last:border-b">
            <Link href={href} className="group flex min-h-16 items-baseline justify-between py-4">
              <span className="group-hover:underline underline-offset-4">{label}</span>
              <span className="poster-type text-3xl">{value}</span>
            </Link>
          </li>
        ))}
      </ul>
      <EraseButton />
    </>
  )
}
