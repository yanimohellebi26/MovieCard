import { cn } from "@/lib/utils/cn"

interface SkeletonProps {
  className?: string
  count?: number
}

function SkeletonLine({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-[var(--card-border)]",
        className
      )}
    />
  )
}

export function Skeleton({ className, count = 1 }: SkeletonProps) {
  if (count === 1) {
    return <SkeletonLine className={className} />
  }

  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonLine key={i} className={className} />
      ))}
    </div>
  )
}
