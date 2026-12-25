import Link from "next/link"
import type { ReactNode } from "react"
import type { ReadFrench } from "@/lib/english"
import { getLanguage } from "@/lib/i18n/server"

interface FrenchNoteProps {
  readonly read: ReadFrench
  /** The texts the note is about. It only shows when one of them has no English version yet. */
  readonly texts: readonly string[]
  /** What to ask CinéBot instead. */
  readonly question?: string
  readonly children: ReactNode
}

/** On the English site, says that a text below is still in French. */
export async function FrenchNote({ read, texts, question, children }: FrenchNoteProps) {
  const { lang } = await getLanguage()
  if (lang === "fr" || texts.every((text) => read(text).lang === "en")) return null
  return (
    <p className="border-l-2 border-rule pl-3 text-[0.9375rem] leading-relaxed">
      {children} {question && (
        <Link href={`/chat?q=${encodeURIComponent(question)}`} className="text-link">
          Ask CinéBot in English
        </Link>
      )}
    </p>
  )
}
