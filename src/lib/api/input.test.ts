import { describe, expect, it } from "vitest"
import { parseFilters } from "@/lib/tonight"
import { parseChatRequest } from "@/lib/rag/request"
import { isUuid, localPath, readObject } from "./input"

const ID = "56c43285-1c95-4e35-8624-7a89928c60a7"
const request = (body: string) => new Request("https://example.org", { method: "POST", body })

describe("localPath", () => {
  it.each(["/collection", "/movie/1?a=b#c", "/"])("keeps %s", (path) => expect(localPath(path)).toBe(path))
  it.each([null, "", "collection", "//example.org", "/\\example.org", "https://example.org", "/\t/example.org", "/a\\b"])(
    "sends %j to the home page",
    (path) => expect(localPath(path)).toBe("/")
  )
})

describe("isUuid", () => {
  it("only accepts a whole identifier", () => {
    expect(isUuid(ID)).toBe(true)
    for (const value of ["abc", "", `${ID}x`, 3, null, undefined, [ID]]) expect(isUuid(value)).toBe(false)
  })
})

describe("readObject", () => {
  it.each(["", "{", "null", "3", "[]", '"text"'])("refuses %j", async (body) => {
    expect(await readObject(request(body))).toBeNull()
  })
  it("refuses a body that is too long, accepts an object", async () => {
    expect(await readObject(request(JSON.stringify({ a: "x".repeat(100_001) })))).toBeNull()
    expect(await readObject(request('{"a":1}'))).toEqual({ a: 1 })
  })
})

describe("parseChatRequest", () => {
  it.each([
    [null, "invalid"],
    [{}, "invalid"],
    [{ message: 3 }, "invalid"],
    [{ message: "  " }, "empty"],
    [{ message: "x".repeat(2001) }, "too-long"],
    [{ message: "a", history: "b" }, "invalid"],
    [{ message: "a", history: [null] }, "invalid"],
    [{ message: "a", history: [{ role: "system", content: "b" }] }, "invalid"],
    [{ message: "a", watched: [{ id: "b" }] }, "invalid"],
    [{ message: "a", watched: [{ id: ID, rating: 11 }] }, "invalid"],
  ])("%j is %s", (body, expected) => expect(parseChatRequest(body as Record<string, unknown> | null)).toBe(expected))

  it("keeps the last ten turns and the films seen", () => {
    const history = Array.from({ length: 14 }, (_, i) => ({ role: "user", content: `q${i}` }))
    const parsed = parseChatRequest({ message: " a ", history, watched: [{ id: ID, rating: 8 }, { id: ID }] })
    expect(parsed).toMatchObject({ message: "a", watched: [{ id: ID, rating: 8 }, { id: ID, rating: null }] })
    expect(parsed).toHaveProperty("history.length", 10)
  })
})

describe("parseFilters", () => {
  it("refuses what is not a filter", () => {
    for (const body of [{ genre: 3 }, { maxRuntime: "x" }, { decade: "1990s" }]) expect(parseFilters(body)).toBeNull()
  })
})
