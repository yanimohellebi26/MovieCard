/** Share of the catalogue already turned into cards, in whole percent. */
export function collectionPercent(cards: number, catalogueSize: number): number {
  if (catalogueSize <= 0) return 0
  return Math.min(100, Math.round((cards / catalogueSize) * 100))
}
