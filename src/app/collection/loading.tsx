import { Skeleton } from "@/components/ui/skeleton"

export default function CollectionLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <Skeleton className="h-8 w-48" />
      {/* Stats row */}
      <div className="flex gap-4">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-24 rounded-full" />
        ))}
      </div>
      {/* Card grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[2.5/3.5] rounded-xl" />
        ))}
      </div>
    </div>
  )
}
