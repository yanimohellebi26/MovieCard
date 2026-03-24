export default function MovementsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-10">
        <div className="h-8 w-72 bg-[var(--card-bg)] rounded animate-pulse" />
        <div className="h-4 w-96 bg-[var(--card-bg)] rounded animate-pulse mt-2" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 animate-pulse"
          >
            <div className="h-1 w-12 bg-[var(--card-border)] rounded-full mb-4" />
            <div className="h-5 w-48 bg-[var(--card-border)] rounded" />
            <div className="flex gap-3 mt-3">
              <div className="h-3 w-20 bg-[var(--card-border)] rounded" />
              <div className="h-3 w-16 bg-[var(--card-border)] rounded" />
            </div>
            <div className="space-y-2 mt-3">
              <div className="h-3 w-full bg-[var(--card-border)] rounded" />
              <div className="h-3 w-5/6 bg-[var(--card-border)] rounded" />
              <div className="h-3 w-2/3 bg-[var(--card-border)] rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
