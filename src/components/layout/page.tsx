import type { ReactNode } from "react"
import { cn } from "@/lib/utils/cn"

/** Column shared by every page: same left and right edges as the header. */
export function Page({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14", className)}>{children}</div>
}

export function PageTitle({ title, children }: { readonly title: string; readonly children?: ReactNode }) {
  return (
    <div className="mb-10">
      <h1 className="poster-type text-balance text-5xl sm:text-6xl">{title}</h1>
      {children && <div className="mt-4 max-w-2xl leading-relaxed text-muted">{children}</div>}
    </div>
  )
}

/** Shown when the database does not answer or a list has nothing to show. */
export function Notice({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <div className="border-y border-rule py-12">
      <h2 className="poster-type text-3xl">{title}</h2>
      <div className="mt-3 max-w-xl leading-relaxed text-muted">{children}</div>
    </div>
  )
}
