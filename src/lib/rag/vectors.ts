/** Precomputed film vectors: int8 in base64, compared by cosine similarity. No runtime import. */

export type Vector = readonly number[]

export function toUnitVector(values: ArrayLike<number>): Vector {
  const list = Array.from(values)
  const norm = Math.hypot(...list) || 1
  return list.map((v) => v / norm)
}

export function decodeVector(base64: string): Vector {
  return toUnitVector(Int8Array.from(Buffer.from(base64, "base64"), (byte) => (byte << 24) >> 24))
}

/** Items closest to the query first; items without a vector are left out. */
export function rankByVector<T extends { readonly id: string }>(
  items: readonly T[],
  vectors: ReadonlyMap<string, Vector>,
  query: Vector,
  limit: number
): T[] {
  return items
    .flatMap((item) => {
      const vector = vectors.get(item.id)
      if (!vector || vector.length !== query.length) return []
      return [{ item, score: vector.reduce((sum, x, i) => sum + x * query[i], 0) }]
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item)
}
