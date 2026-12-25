"use client"

import { useLanguage } from "@/lib/i18n/client"
import { cn } from "@/lib/utils/cn"

export function Skeleton({ className }: { readonly className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse bg-foreground/15", className)} />
}

/** Waiting state shared by the pages: the title, a line of text, then the shape of what comes. */
export function PageSkeleton({ shape = "list" }: { readonly shape?: "list" | "posters" | "cards" | "sheet" }) {
  const { t } = useLanguage()
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14" role="status">
      <span className="sr-only">{t("Chargement…", "Loading…")}</span>
      <Skeleton className="h-14 w-64" />
      <Skeleton className="mt-5 h-4 w-full max-w-md" />
      <div className="mt-12">
        {shape === "list" &&
          Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="border-t border-rule py-6">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="mt-3 h-4 w-full max-w-xl" />
            </div>
          ))}
        {shape === "posters" && (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }, (_, i) => (
              <Skeleton key={i} className="aspect-[5/9]" />
            ))}
          </div>
        )}
        {shape === "cards" && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="aspect-[14/11]" />
            ))}
          </div>
        )}
        {shape === "sheet" && <Skeleton className="h-[34rem]" />}
      </div>
    </div>
  )
}
