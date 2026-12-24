import { describe, expect, it, vi } from "vitest"
import type { CatalogueFilm } from "@/lib/catalogue"
import { NextDraw, type Draw } from "./next-draw"

const film = (id: string): Draw => ({ film: { id } as CatalogueFilm, error: null })

describe("NextDraw", () => {
  it("serves the film drawn ahead without asking again", async () => {
    const request = vi.fn(async () => film("a"))
    const next = new NextDraw(request)
    next.prepare({}, ["x"])
    next.prepare({}, ["x"])
    expect((await next.take({}, ["x"])).film?.id).toBe("a")
    expect(request).toHaveBeenCalledTimes(1)
  })

  it("draws again when the filters or the refusals changed", async () => {
    const request = vi.fn(async (filters: object) => film("genre" in filters ? "western" : "any"))
    const next = new NextDraw(request)
    next.prepare({}, ["x"])
    expect((await next.take({ genre: "western" }, ["x"])).film?.id).toBe("western")
  })

  it("asks again on click after a failure ahead of time", async () => {
    const request = vi.fn<() => Promise<Draw>>().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(film("b"))
    const next = new NextDraw(request)
    next.prepare({}, [])
    expect((await next.take({}, [])).film?.id).toBe("b")
  })

  it("never serves the same draw twice", async () => {
    const request = vi.fn(async () => film(String(request.mock.calls.length)))
    const next = new NextDraw(request)
    next.prepare({}, [])
    expect((await next.take({}, [])).film?.id).toBe("1")
    expect((await next.take({}, [])).film?.id).toBe("2")
  })
})
