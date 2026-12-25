import { describe, expect, it } from "vitest"
import films from "@/data/english/films.json"
import learn from "@/data/english/learn.json"
import directors from "@/data/english/directors.json"
import { frenchReader, getReader, textKey } from "./english"
import { translationProblem } from "./translation-check"

describe("English texts", () => {
  it("are found by their French text", () => {
    const read = frenchReader({ [textKey("Le son hors champ")]: "Off-screen sound" })
    expect(read("Le son hors champ")).toEqual({ lang: "en", children: "Off-screen sound" })
  })

  it("leave the French, marked as French, when a text is new or has changed", () => {
    const read = frenchReader({ [textKey("Le son hors champ")]: "Off-screen sound" })
    expect(read("Le son hors-champ")).toEqual({ lang: "fr", children: "Le son hors-champ" })
  })

  it("are not used on the French site", async () => {
    const read = await getReader("learn", "fr")
    expect(read("Première parisienne")).toEqual({ lang: "fr", children: "Première parisienne" })
    expect((await getReader("learn", "en"))("Première parisienne")).toEqual({ lang: "en", children: "Paris premiere" })
  })

  it("show no Markdown, in either language", () => {
    const french = "**Le cadre :** une focale courte, comme dans *Stalker*."
    expect(frenchReader(null)(french).children).toBe("Le cadre : une focale courte, comme dans Stalker.")
    for (const text of [films, learn, directors].flatMap((file) => Object.values(file))) {
      expect(text.trim()).not.toBe("")
      expect(frenchReader({ [textKey("x")]: text })("x").children).not.toMatch(/\*|^#|```/)
    }
  })
})

describe("translationProblem", () => {
  it("sees a lost number, and accepts a decade written the English way", () => {
    expect(translationProblem("Sorti en 1954.", "Released in 1945.")).toMatch(/number lost: 1954/)
    expect(translationProblem("La fin des années 60.", "The end of the 1960s.")).toBeNull()
    expect(translationProblem("Un budget de 10 000 dollars.", "A budget of $10,000.")).toBeNull()
  })

  it("sees French left outside of quotation marks", () => {
    expect(translationProblem("Une caméra qui bouge.", "Une camera qui moves.")).toMatch(/French left/)
    expect(translationProblem("« Les Enfants dans les bois »", '"Les Enfants dans les bois"')).toBeNull()
  })

  it("sees a text cut short", () => {
    expect(translationProblem("Une longue phrase. ".repeat(10), "A long sentence.")).toMatch(/length/)
  })
})
