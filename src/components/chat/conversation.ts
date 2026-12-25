import { CHAT_KEY } from "@/lib/journal/store"

export interface Message {
  readonly id: string
  readonly role: "user" | "assistant"
  readonly content: string
  /** A message of the site, not of the model: not sent back with the next question. */
  readonly isError?: boolean
}

/** Older messages are dropped: enough to read back, not enough to fill the storage. */
const MAX_KEPT = 60

const isMessage = (value: unknown): value is Message => {
  const m = value as Partial<Message> | null
  return typeof m?.id === "string" && typeof m.content === "string" && (m.role === "user" || m.role === "assistant")
}

export function parseConversation(text: string | null): readonly Message[] {
  try {
    const stored: unknown = JSON.parse(text ?? "[]")
    return Array.isArray(stored) ? stored.filter(isMessage).slice(-MAX_KEPT) : []
  } catch {
    return []
  }
}

/** The conversation kept in this browser. */
export function readConversation(): readonly Message[] {
  try {
    return parseConversation(window.localStorage.getItem(CHAT_KEY))
  } catch {
    return []
  }
}

export function keepConversation(messages: readonly Message[]): void {
  try {
    if (messages.length === 0) window.localStorage.removeItem(CHAT_KEY)
    else window.localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-MAX_KEPT)))
  } catch {
    // Storage is blocked: the conversation lasts as long as the page.
  }
}
