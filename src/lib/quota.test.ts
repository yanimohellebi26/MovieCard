import type { SupabaseClient } from "@supabase/supabase-js"
import { afterEach, describe, expect, it, vi } from "vitest"
import { consumeQuota } from "./quota"

const database = (answer: { data: unknown; error: { message: string } | null }) => {
  const rpc = vi.fn(() => ({ abortSignal: () => Promise.resolve(answer) }))
  return { client: { rpc } as unknown as SupabaseClient, rpc }
}

describe("consumeQuota", () => {
  afterEach(() => vi.restoreAllMocks())

  it("follows the database, and never sends it an address", async () => {
    const { client, rpc } = database({ data: 90, error: null })
    const result = await consumeQuota({ name: "a", limit: 1, windowSeconds: 60 }, "203.0.113.7", client, 0)
    expect(result).toEqual({ allowed: false, retryAfterSeconds: 90 })
    expect(JSON.stringify(rpc.mock.calls)).not.toContain("203.0.113.7")
  })

  it("counts by itself without a database", async () => {
    const quota = { name: "b", limit: 2, windowSeconds: 60 }
    const hit = (who: string) => consumeQuota(quota, who, null, 0).then((r) => r.allowed)
    expect([await hit("x"), await hit("x"), await hit("x"), await hit("y")]).toEqual([true, true, false, true])
  })

  it("counts by itself when the function is missing, and leaves the database alone for a while", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const { client, rpc } = database({ data: null, error: { message: "missing" } })
    const quota = { name: "c", limit: 1, windowSeconds: 60 }
    expect((await consumeQuota(quota, "x", client, 1000)).allowed).toBe(true)
    expect((await consumeQuota(quota, "x", client, 2000)).allowed).toBe(false)
    expect(rpc).toHaveBeenCalledTimes(1)
  })
})
