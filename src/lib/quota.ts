import { createHmac } from "node:crypto"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { createRateLimiter, type RateLimiter, type RateLimitResult } from "./rate-limit"

/**
 * Limits shared by every server instance, counted in the database by consume_quota()
 * (supabase/migration-quotas.sql). Without the service key, or while the function does not
 * exist, each instance counts on its own.
 */
const RETRY_DATABASE_MS = 10 * 60 * 1000
const DATABASE_TIMEOUT_MS = 1500

let admin: SupabaseClient | null = null
let databaseDownUntil = 0
const local = new Map<string, RateLimiter>()

function adminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  admin ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  return admin
}

/** An address is personal data: only a keyed hash of it reaches the database. */
const pseudonym = (who: string) =>
  createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "local").update(who).digest("base64url").slice(0, 22)

export interface Quota {
  readonly name: string
  readonly limit: number
  readonly windowSeconds: number
}

export async function consumeQuota(
  { name, limit, windowSeconds }: Quota,
  who = "all",
  client: SupabaseClient | null = adminClient(),
  now: number = Date.now()
): Promise<RateLimitResult> {
  if (client && now >= databaseDownUntil) {
    const { data, error } = await client
      .rpc("consume_quota", {
        p_key: who === "all" ? name : `${name}:${pseudonym(who)}`,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      })
      .abortSignal(AbortSignal.timeout(DATABASE_TIMEOUT_MS))
    const retryAfter: unknown = data
    if (!error && typeof retryAfter === "number") {
      return { allowed: retryAfter === 0, retryAfterSeconds: retryAfter }
    }
    console.error("Shared quota unavailable, counting in this instance:", error?.message)
    databaseDownUntil = now + RETRY_DATABASE_MS
  }
  let limiter = local.get(name)
  if (!limiter) local.set(name, (limiter = createRateLimiter(limit, windowSeconds * 1000)))
  return limiter.check(who, now)
}
