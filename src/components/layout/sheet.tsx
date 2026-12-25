import type { ReactNode } from "react"

/** Blocks of a printed page: main text, list, side column. */
export function Part({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section>
      <h2 className="poster-type mb-3 text-3xl">{title}</h2>
      <div className="leading-relaxed">{children}</div>
    </section>
  )
}

export function Points({ items, lang }: { readonly items: readonly string[]; readonly lang?: string }) {
  return (
    <ul lang={lang} className="list-disc space-y-2.5 pl-5 marker:text-muted">
      {items.map((item) => <li key={item}>{item}</li>)}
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
