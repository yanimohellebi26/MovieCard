import { describe, expect, it } from "vitest"
import { clientIp, createRateLimiter } from "./rate-limit"

describe("createRateLimiter", () => {
  it("allows up to the limit, then refuses within the window", () => {
    const limiter = createRateLimiter(3, 60_000)
    const t0 = 1_000_000
    expect(limiter.check("a", t0).allowed).toBe(true)
    expect(limiter.check("a", t0 + 1).allowed).toBe(true)
    expect(limiter.check("a", t0 + 2).allowed).toBe(true)

    const refused = limiter.check("a", t0 + 3)
    expect(refused.allowed).toBe(false)
    expect(refused.retryAfterSeconds).toBe(60)
  })

  it("counts each key separately", () => {
    const limiter = createRateLimiter(1, 60_000)
    expect(limiter.check("a", 0).allowed).toBe(true)
    expect(limiter.check("b", 0).allowed).toBe(true)
    expect(limiter.check("a", 1).allowed).toBe(false)
  })

  it("allows again once the oldest hit leaves the window", () => {
    const limiter = createRateLimiter(2, 10_000)
    limiter.check("a", 0)
    limiter.check("a", 5_000)
    expect(limiter.check("a", 9_999).allowed).toBe(false)
    expect(limiter.check("a", 10_000).allowed).toBe(true)
    expect(limiter.check("a", 10_001).allowed).toBe(false)
  })
})

describe("clientIp", () => {
  it("takes the first address of x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })
    expect(clientIp(headers)).toBe("203.0.113.7")
  })

  it("falls back to x-real-ip, then to a shared bucket", () => {
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2")
    expect(clientIp(new Headers())).toBe("unknown")
  })
})
