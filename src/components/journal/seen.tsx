"use client"

import { useLanguage } from "@/lib/i18n/client"
import { watchedEntries } from "@/lib/journal/journal"
import { useJournal } from "@/lib/journal/store"

interface SeenProps {
  /** Films seen by the account, or null without one: this browser's journal is then used. */
  readonly accountSeen: readonly string[] | null
}

function useSeen(accountSeen: readonly string[] | null): ReadonlySet<string> {
  const journal = useJournal()
  return new Set(accountSeen ?? watchedEntries(journal ?? []).map((e) => e.filmId))
}

/** "Vu", next to a film already seen. */
export function SeenNote({ accountSeen, filmId }: SeenProps & { readonly filmId: string }) {
  const { t } = useLanguage()
  return useSeen(accountSeen).has(filmId) ? <span className="mt-1 block text-xs font-semibold">{t("Vu", "Seen")}</span> : null
}

/** How far along a list of films the person is. */
export function SeenCount({ accountSeen, filmIds }: SeenProps & { readonly filmIds: readonly string[] }) {
  const { t } = useLanguage()
  const seen = useSeen(accountSeen)
  const count = filmIds.filter((id) => seen.has(id)).length
  if (count === 0) return null
  return <>{t(` ${count} sur ${filmIds.length} déjà vus.`, ` ${count} of ${filmIds.length} seen so far.`)}</>
}

/** In a journey: this film is seen, or it is the next one to watch. */
export function StepState({ accountSeen, filmIds, filmId }: SeenProps & { readonly filmIds: readonly string[]; readonly filmId: string }) {
  const { t } = useLanguage()
  const seen = useSeen(accountSeen)
  if (seen.has(filmId)) return <span className="font-semibold text-foreground">, {t("vu", "seen")}</span>
  const isNext = filmIds.some((id) => seen.has(id)) && filmIds.find((id) => !seen.has(id)) === filmId
  return isNext ? <span className="font-semibold text-foreground">, {t("le prochain à voir", "next to watch")}</span> : null
}
