/** Rails available for the title on the marquee; one more carries the director and the year. */
export const MAX_TITLE_RAILS = 3

/**
 * Splits a title over the rails so that the longest rail is as short as possible:
 * the letters can then be as large as the board allows. Words are never cut.
 */
export function marqueeRails(title: string, maxRails: number = MAX_TITLE_RAILS): string[] {
  const words = title.trim().toLocaleUpperCase("fr").split(/\s+/)
  // One rail up to 12 letters, two up to 26, three beyond.
  const wanted = title.length <= 12 ? 1 : title.length <= 26 ? 2 : 3
  const rails = Math.min(wanted, maxRails, words.length)

  let best: string[] = [words.join(" ")]
  let bestWidth = rails === 1 ? best[0].length : Infinity

  const split = (start: number, left: number, lines: string[]) => {
    if (left === 1) {
      const candidate = [...lines, words.slice(start).join(" ")]
      const width = Math.max(...candidate.map((l) => l.length))
      if (width < bestWidth) {
        best = candidate
        bestWidth = width
      }
      return
    }
    for (let end = start + 1; end <= words.length - left + 1; end++) {
      split(end, left - 1, [...lines, words.slice(start, end).join(" ")])
    }
  }
  if (rails > 1) split(0, rails, [])
  return best
}
