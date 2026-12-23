export interface BarRow {
  readonly label: string
  readonly value: number
  /** Written at the end of the row. Defaults to the value. */
  readonly text?: string
  /** Full length of this row. Defaults to the largest value of the list. */
  readonly max?: number
}

/** Horizontal bars in ink, one per line, with the number written out. */
export function Bars({ rows }: { readonly rows: readonly BarRow[] }) {
  const largest = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-2.5">
      {rows.map(({ label, value, text, max }) => (
        <li key={label} className="grid grid-cols-[8.5rem_1fr_3.5rem] items-center gap-3 text-[0.9375rem]">
          <span className="truncate">{label}</span>
          <span className="block h-3 bg-card-bg" aria-hidden="true">
            <span className="block h-full bg-foreground" style={{ width: `${(value / (max ?? largest)) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums">{text ?? value}</span>
        </li>
      ))}
    </ul>
  )
}
