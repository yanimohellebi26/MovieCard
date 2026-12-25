"use client"

import { useLanguage } from "@/lib/i18n/client"

interface ChatMessageProps {
  readonly role: "user" | "assistant"
  readonly content: string
  readonly isStreaming?: boolean
}

/** One line of dialogue, set like a screenplay: the speaker centred above the words. */
export function ChatMessage({ role, content, isStreaming }: ChatMessageProps) {
  const { t } = useLanguage()
  return (
    <div className="mx-auto mb-8 max-w-[34rem] last:mb-0">
      <p className="mb-1.5 text-center text-[0.9375rem] font-semibold">{role === "user" ? t("Vous", "You") : "CinéBot"}</p>
      <p className={role === "user" ? "text-center leading-relaxed text-muted" : "whitespace-pre-wrap leading-relaxed"}>
        {content}
        {isStreaming &&
          (content ? (
            <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-accent" aria-hidden="true" />
          ) : (
            <span className="block animate-pulse text-center text-muted">
              {t("cherche dans le catalogue…", "searching the catalog…")}
            </span>
          ))}
      </p>
    </div>
  )
}
