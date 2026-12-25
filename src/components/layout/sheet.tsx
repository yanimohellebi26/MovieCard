import type { ReactNode } from "react"
import type { ReadFrench } from "@/lib/english"

/** Blocks of a printed page: main text, list, side column. */
export function Part({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section>
      <h2 className="poster-type mb-3 text-3xl">{title}</h2>
      <div className="leading-relaxed">{children}</div>
    </section>
  )
}

interface TextsProps {
  readonly items: readonly string[]
  readonly read: ReadFrench
}

export function Points({ items, read }: TextsProps) {
  return (
    <ul className="list-disc space-y-2.5 pl-5 marker:text-muted">
      {items.map((item) => <li key={item} {...read(item)} />)}
    </ul>
  )
}

/** Short entries of the side column: names, awards, influences. */
export function Entries({ items, read }: TextsProps) {
  return (
    <ul className="space-y-1">
      {items.map((item) => <li key={item} {...read(item)} />)}
    </ul>
  )
}

export function Side({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="border-t border-rule pt-3">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {children}
    </section>
  )
}
