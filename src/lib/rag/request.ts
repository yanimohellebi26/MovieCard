import { isUuid } from "@/lib/api/input"
import { MAX_MESSAGE } from "./limits"

export interface ChatTurn {
  readonly role: "user" | "assistant"
  readonly content: string
}

/** A film the person has seen, most recent first. Sent by the browser when there is no account. */
export interface SeenFilm {
  readonly id: string
  readonly rating: number | null
}

export interface ChatRequest {
  readonly message: string
  readonly history: readonly ChatTurn[]
  readonly watched: readonly SeenFilm[]
}

const MAX_TURNS = 10
const MAX_TURN_LENGTH = 4000
const MAX_WATCHED = 400

export type ChatRequestProblem = "invalid" | "empty" | "too-long"

/** Checks what the chat receives before anything is searched or paid for. */
export function parseChatRequest(body: Record<string, unknown> | null): ChatRequest | ChatRequestProblem {
  if (!body) return "invalid"
  const { message, history = [], watched = [] } = body
  if (typeof message !== "string") return "invalid"
  if (message.trim() === "") return "empty"
  if (message.length > MAX_MESSAGE) return "too-long"
  if (!Array.isArray(history) || !Array.isArray(watched)) return "invalid"

  const turns: ChatTurn[] = []
  for (const turn of history.slice(-MAX_TURNS) as unknown[]) {
    const { role, content } = (turn ?? {}) as Partial<ChatTurn>
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return "invalid"
    if (content !== "") turns.push({ role, content: content.slice(0, MAX_TURN_LENGTH) })
  }

  const films: SeenFilm[] = []
  for (const film of watched.slice(0, MAX_WATCHED) as unknown[]) {
    const { id, rating = null } = (film ?? {}) as Partial<SeenFilm>
    if (!isUuid(id) || !(rating === null || (Number.isInteger(rating) && rating >= 1 && rating <= 10))) return "invalid"
    films.push({ id, rating })
  }

  return { message: message.trim(), history: turns, watched: films }
}
