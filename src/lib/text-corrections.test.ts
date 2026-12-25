import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import corrections from "@/data/text-corrections.json"
import { correctedFilm, parseCorrections } from "./text-corrections"

const IKIRU = "26461e39-da65-46bb-8887-c5458493ec65"
const EYES_WITHOUT_A_FACE = "74330f1b-c25c-4ad7-98e8-ba7371b7389a"

describe("text corrections", () => {
  it("are the same on the site and in the SQL files", () => {
    const files = ["supabase/corrections-textes-ia.sql", "supabase/corrections-prix.sql"].map((f) => readFileSync(f, "utf8"))
    expect(corrections).toEqual(files.flatMap(parseCorrections))
    expect(corrections).toHaveLength(files.join("\n").match(/^update /gm)?.length ?? 0)
  })

  it("take back the Golden Bear that Ikiru never won", () => {
    const film = { id: IKIRU, cultural_note: "un film qui a valu à Kurosawa l'Ours d'Or à la Berlinale." }
    expect(correctedFilm(film).cultural_note).toBe(
      "un film qui a valu à Kurosawa un Prix spécial du Sénat de Berlin à la Berlinale de 1954."
    )
  })

  it("reach texts nested in the notes to read before the film", () => {
    const wrong = "Un choc au Festival de Cannes, avec des spectateurs s'évanouissant ou quittant la salle."
    const film = { id: EYES_WITHOUT_A_FACE, pre_watch_context: { fun_fact: wrong, viewing_tips: [wrong] } }
    const { fun_fact, viewing_tips } = correctedFilm(film).pre_watch_context
    expect(fun_fact).toContain("Festival d'Édimbourg")
    expect(viewing_tips[0]).toBe(fun_fact)
  })

  it("change nothing the second time, nor any other film", () => {
    const film = { id: IKIRU, cultural_note: "qui a valu à Kurosawa l'Ours d'Or à la Berlinale" }
    const once = correctedFilm(film)
    expect(correctedFilm(once)).toEqual(once)
    const other = { ...film, id: "00000000-0000-4000-8000-000000000000" }
    expect(correctedFilm(other)).toBe(other)
  })
})
