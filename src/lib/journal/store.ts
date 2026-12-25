"use client"

import { useSyncExternalStore } from "react"
import { journalFromOldCards, parseJournal, type Journal } from "./journal"

const KEY = "moviecard.journal"
const OLD_CARDS_KEY = "moviecard.visitor-cards"
export const CHAT_KEY = "moviecard.chat"

const EMPTY: Journal = []
const listeners = new Set<() => void>()
let current: Journal | null = null
/** False once the browser has refused to keep something: the page then says so. */
let kept = true

function load(): Journal {
  try {
    const text = window.localStorage.getItem(KEY)
    if (text !== null) return parseJournal(text)
    const old = window.localStorage.getItem(OLD_CARDS_KEY)
    return old === null ? EMPTY : journalFromOldCards(old)
  } catch {
    kept = false
    return EMPTY
  }
}

export function readJournal(): Journal {
  current ??= load()
  return current
}

export function updateJournal(change: (journal: Journal) => Journal): Journal {
  // Another tab may have written since: start from what is stored.
  const base = kept ? load() : readJournal()
  current = change(base)
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current))
    window.localStorage.removeItem(OLD_CARDS_KEY)
    kept = true
  } catch {
    kept = false
  }
  listeners.forEach((notify) => notify())
  return current
}

/** Removes everything the site has kept here: films, cards, reviews, conversation. */
export function eraseEverything(): void {
  for (const key of [KEY, OLD_CARDS_KEY, CHAT_KEY]) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Storage is blocked: nothing was kept.
    }
  }
  current = EMPTY
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void): () => void {
  const fromAnotherTab = (event: StorageEvent) => {
    if (event.key !== null && event.key !== KEY) return
    current = null
    notify()
  }
  listeners.add(notify)
  window.addEventListener("storage", fromAnotherTab)
  return () => {
    listeners.delete(notify)
    window.removeEventListener("storage", fromAnotherTab)
  }
}

/** The journal of this browser, or null while the page is still the server's. */
export function useJournal(): Journal | null {
  return useSyncExternalStore(subscribe, readJournal, () => null)
}

/** Whether this browser accepts to keep the journal from one visit to the next. */
export function useIsKept(): boolean {
  return useSyncExternalStore(subscribe, () => kept, () => true)
}
