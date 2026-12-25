"use client"

import type { ReactNode } from "react"
import { findEntry } from "@/lib/journal/journal"
import { useJournal } from "@/lib/journal/store"

/** Shows its content, which gives the plot away, only once this browser has the film as seen. */
export function AfterWatching({ filmId, children }: { readonly filmId: string; readonly children: ReactNode }) {
  return findEntry(useJournal() ?? [], filmId)?.status === "watched" ? children : null
}
