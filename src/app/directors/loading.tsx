export default function DirectorsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-10">
        <div className="h-8 w-52 bg-[var(--card-bg)] rounded animate-pulse" />
        <div className="h-4 w-96 bg-[var(--card-bg)] rounded animate-pulse mt-2" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 animate-pulse"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[var(--card-border)]" />
              <div className="flex-1">
                <div className="h-5 w-40 bg-[var(--card-border)] rounded" />
                <div className="h-3 w-24 bg-[var(--card-border)] rounded mt-2" />
              </div>
            </div>
            <div className="space-y-2 mt-3">
              <div className="h-3 w-full bg-[var(--card-border)] rounded" />
              <div className="h-3 w-4/5 bg-[var(--card-border)] rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
