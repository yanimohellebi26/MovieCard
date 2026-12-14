import { afterEach, describe, expect, it, vi } from "vitest"
import { getVertexConfig, parseJsonAnswer } from "./vertex"
import { DEMO_USER_ID, isDemoUser } from "../demo"

describe("getVertexConfig", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("needs both the key and the project", () => {
    vi.stubEnv("VERTEX_API_KEY", "key")
    vi.stubEnv("VERTEX_PROJECT", "")
    expect(getVertexConfig()).toBeNull()
  })

  it("trims values and falls back to global and Flash-Lite", () => {
    vi.stubEnv("VERTEX_API_KEY", " key\r")
    vi.stubEnv("VERTEX_PROJECT", "demo-project")
    vi.stubEnv("VERTEX_LOCATION", "")
    vi.stubEnv("GEMINI_MODEL", "")
    expect(getVertexConfig()).toEqual({
      apiKey: "key",
      project: "demo-project",
      location: "global",
      model: "gemini-3.5-flash-lite",
    })
  })
})

describe("parseJsonAnswer", () => {
  it("reads plain JSON and JSON wrapped in a code fence", () => {
    expect(parseJsonAnswer<{ a: number }>('{"a": 1}')).toEqual({ a: 1 })
    expect(parseJsonAnswer<{ a: number }>('```json\n{"a": 2}\n```')).toEqual({ a: 2 })
  })
})

describe("isDemoUser", () => {
  it("recognises only the demo account", () => {
    expect(isDemoUser({ id: DEMO_USER_ID })).toBe(true)
    expect(isDemoUser({ id: "someone-else" })).toBe(false)
    expect(isDemoUser(null)).toBe(false)
  })
})
