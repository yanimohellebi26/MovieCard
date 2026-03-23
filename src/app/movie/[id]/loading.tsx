import { Skeleton } from "@/components/ui/skeleton"

export default function MovieLoading() {
  return (
    <div className="min-h-screen">
      {/* Backdrop skeleton */}
      <Skeleton className="absolute inset-0 h-[50vh] w-full" />
      <div className="relative pt-[30vh] px-4">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <Skeleton className="w-[250px] h-[375px] rounded-2xl shrink-0" />
          {/* Info */}
          <div className="flex-1 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <div className="pt-4 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
