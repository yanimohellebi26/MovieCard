import { Skeleton } from "@/components/ui/skeleton"

export default function ProgressLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <Skeleton className="h-8 w-48" />
      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      {/* Streak */}
      <Skeleton className="h-20 rounded-2xl" />
      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      {/* Badges */}
      <Skeleton className="h-32 rounded-2xl" />
    </div>
  )
}
