import { NextResponse } from "next/server"

/** Checks on what the API receives. Anything unexpected gets a 400, never an exception. */

const MAX_BODY = 100_000

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value)

/** The JSON object sent, or null if the body is anything else. */
export async function readObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const text = await request.text()
    if (text.length > MAX_BODY) return null
    const body: unknown = JSON.parse(text)
    return body !== null && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export const refuse = (status: number, error: string, headers?: HeadersInit) =>
  NextResponse.json({ error }, { status, headers })

/** A path of this site: "//example.org" and "https://example.org" would leave it. */
export function localPath(value: string | null | undefined): string {
  return value && /^\/(?![/\\])[^\\\u0000-\u001f]*$/.test(value) ? value : "/"
}
