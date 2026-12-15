/**
 * In-memory sliding-window rate limit, keyed by client IP.
 *
 * Best effort: on Vercel each warm instance keeps its own counters, so this
 * caps bursts from one client rather than enforcing an exact global quota.
 */

export interface RateLimitResult {
  readonly allowed: boolean
  readonly retryAfterSeconds: number
}

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult
}

const MAX_TRACKED_KEYS = 5000

export function createRateLimiter(limit: number, windowMs: number): RateLimiter {
  const hits = new Map<string, number[]>()

  function prune(now: number) {
    for (const [key, times] of hits) {
      if (now - times[times.length - 1] >= windowMs) hits.delete(key)
    }
  }

  return {
    check(key, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)

      if (recent.length >= limit) {
        hits.set(key, recent)
        const retryAfterMs = windowMs - (now - recent[0])
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) }
      }

      recent.push(now)
      hits.set(key, recent)
      if (hits.size > MAX_TRACKED_KEYS) prune(now)
      return { allowed: true, retryAfterSeconds: 0 }
    },
  }
}

/** Client IP as set by the hosting proxy (Vercel overwrites x-forwarded-for). */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first
  }
  return headers.get("x-real-ip")?.trim() || "unknown"
}
