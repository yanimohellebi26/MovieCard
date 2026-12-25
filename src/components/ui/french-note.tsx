import Link from "next/link"
import type { ReactNode } from "react"
import { getLanguage } from "@/lib/i18n/server"

/** On the English site: the long texts exist in French only. `question` is asked to CinéBot instead. */
export async function FrenchNote({ children, question }: { readonly children: ReactNode; readonly question?: string }) {
  const { lang } = await getLanguage()
  if (lang === "fr") return null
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
