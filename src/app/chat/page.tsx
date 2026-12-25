import type { Metadata } from "next"
import { ChatWindow } from "@/components/chat/chat-window"
import { getLanguage } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: "CinéBot, MovieCard",
    description: t("Posez une question sur les films du catalogue.", "Ask a question about the films of the catalog."),
  }
}

interface ChatPageProps {
  readonly searchParams: Promise<{ q?: string | string[] }>
}

/** `?q=` writes a question in the field; it is never sent without a click. */
export default async function ChatPage({ searchParams }: ChatPageProps) {
  const { q } = await searchParams
  return <ChatWindow question={typeof q === "string" ? q.slice(0, 300) : ""} />
}
