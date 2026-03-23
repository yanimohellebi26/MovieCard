export interface CardPalette {
  readonly primary: string
  readonly secondary: string
  readonly tertiary: string
  readonly accent: string
}

function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0")
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

/**
 * Génère une palette de 4 couleurs harmonieuses depuis le RNG
 */
export function generatePalette(rng: () => number): CardPalette {
  const baseHue = Math.floor(rng() * 360)
  const saturation = 0.4 + rng() * 0.3 // 40-70%
  const lightness = 0.3 + rng() * 0.2 // 30-50%

  // Complementary harmony with variations
  const primary = hslToHex(baseHue, saturation, lightness)
  const secondary = hslToHex((baseHue + 30) % 360, saturation * 0.8, lightness + 0.1)
  const tertiary = hslToHex((baseHue + 180) % 360, saturation * 0.6, lightness + 0.15)
  const accent = hslToHex((baseHue + 60) % 360, saturation + 0.1, lightness + 0.2)

  return { primary, secondary, tertiary, accent }
}
