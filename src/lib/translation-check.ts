/**
 * What a program can see wrong in a translation: a number lost, French left in place, a text
 * cut short. Returns null when nothing shows; it does not mean the translation is good.
 */
export function translationProblem(french: string, english: string): string | null {
  const numbers = (text: string) => new Set(text.replace(/(\d)[\s\u00a0\u202f.,](?=\d{3}\b)/g, "$1").match(/\d+/g) ?? [])
  const kept = [...numbers(english)]
  // "années 60" may become "1960s": the number is still there, inside another.
  const lost = [...numbers(french)].filter((n) => !kept.some((k) => k.endsWith(n)))
  if (lost.length > 0) return `number lost: ${lost.join(", ")}`

  // Titles and quotations may stay in French: look outside of quotation marks.
  const outside = english.replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, " ")
  const words = outside.match(/(?<![\p{L}'’-])(?:une|des|les|est|dans|avec|pour|qui|sur|ses|cette|était|été)(?![\p{L}'’-])/giu) ?? []
  if (words.length > 1) return `French left: ${words.join(", ")}`

  if (french.length > 80 && (english.length < french.length * 0.6 || english.length > french.length * 1.35)) {
    return `length: ${french.length} to ${english.length}`
  }
  return null
}
