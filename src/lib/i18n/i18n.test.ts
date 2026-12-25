import { describe, expect, it } from "vitest"
import { formatDate, formatMark, formatRuntime } from "@/lib/utils/format"
import { pickLang } from "./index"

describe("pickLang", () => {
  it.each([
    [undefined, "fr-FR,fr;q=0.9,en;q=0.8", "fr"],
    [undefined, "en-US,en;q=0.9,fr;q=0.8", "en"],
    [undefined, "fr;q=0.3, en;q=0.7", "en"],
    [undefined, "de-DE,de;q=0.9,fr;q=0.5", "fr"],
    [undefined, "ja", "en"],
    [undefined, null, "en"],
    [undefined, "fr;q=0", "en"],
    ["fr", "en-US", "fr"],
    ["en", "fr-FR", "en"],
    ["de", "fr-FR", "fr"],
  ])("cookie %s and browser %s give %s", (cookie, header, expected) => {
    expect(pickLang(cookie, header)).toBe(expected)
  })
})

describe("formats", () => {
  it("follow the language", () => {
    expect(formatRuntime(112, "fr")).toBe("1 h 52")
    expect(formatRuntime(112, "en")).toBe("1h 52m")
    expect(formatRuntime(120, "en")).toBe("2h")
    expect(formatRuntime(45, "en")).toBe("45m")
    expect(formatMark(7.54, "fr")).toBe("7,5")
    expect(formatMark(8, "en")).toBe("8")
    expect(formatDate("2026-12-25T12:00:00Z", "en")).toBe("December 25, 2026")
  })
})
