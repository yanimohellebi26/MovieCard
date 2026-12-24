import type { CatalogueFilm } from "@/lib/catalogue"
import type { DrawFilters } from "@/lib/tonight"

export interface Draw {
  readonly film: CatalogueFilm | null
  readonly error: string | null
}

type Request = (filters: DrawFilters, excludeIds: readonly string[]) => Promise<Draw>

/** The film drawn ahead of the click. It only counts for the filters and refusals it was drawn with. */
export class NextDraw {
  private ahead: { readonly key: string; readonly result: Promise<Draw | null> } | null = null

  constructor(private readonly request: Request) {}

  prepare(filters: DrawFilters, excludeIds: readonly string[]): void {
    const key = JSON.stringify([filters, excludeIds])
    if (this.ahead?.key === key) return
    // A failure ahead of time stays silent: the click asks again.
    this.ahead = { key, result: this.request(filters, excludeIds).then((d) => (d.film ? d : null), () => null) }
  }

  async take(filters: DrawFilters, excludeIds: readonly string[]): Promise<Draw> {
    const ahead = this.ahead?.key === JSON.stringify([filters, excludeIds]) ? this.ahead.result : null
    this.ahead = null
    return (await ahead) ?? this.request(filters, excludeIds)
  }
}

/** Puts pictures in the browser's cache; a slow or missing one never holds the draw for long. */
export async function preloadImages(urls: readonly (string | null | undefined)[], limitMs = 2500): Promise<void> {
  const loads = urls.filter(Boolean).map((url) => {
    const image = new Image()
    image.src = url as string
    return image.decode().catch(() => undefined)
  })
  await Promise.race([Promise.all(loads), new Promise((resolve) => setTimeout(resolve, limitMs))])
}
