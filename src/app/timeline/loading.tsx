// Fixed pseudo-random heights (24–124 px) keep the skeleton pure and stable across renders
const SKELETON_BAR_HEIGHTS = [52, 96, 38, 110, 70, 124, 44, 88, 60, 102, 30, 78]

export default function TimelineLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-8 w-64 bg-[var(--card-border)] rounded mb-2" />
      <div className="h-4 w-96 bg-[var(--card-border)] rounded mb-8" />

      {/* Movement filter bar skeleton */}
      <div className="flex gap-2 mb-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-6 w-20 bg-[var(--card-border)] rounded-full" />
        ))}
      </div>

      {/* Timeline bars skeleton */}
      <div className="flex items-end gap-1 justify-center h-48 mb-8">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center" style={{ minWidth: 72 }}>
            <div
              className="w-10 bg-[var(--card-border)] rounded-t-md"
              style={{ height: SKELETON_BAR_HEIGHTS[i] }}
            />
            <div className="h-3 w-6 bg-[var(--card-border)] rounded mt-1" />
          </div>
        ))}
      </div>
    </div>
  )
}
