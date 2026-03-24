export default function CatalogLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="h-8 w-40 bg-[var(--card-bg)] rounded animate-pulse" />
        <div className="h-4 w-72 bg-[var(--card-bg)] rounded animate-pulse mt-2" />
      </div>

      <div className="h-12 w-full bg-[var(--card-bg)] rounded-xl animate-pulse mb-4" />
      <div className="h-8 w-full bg-[var(--card-bg)] rounded-lg animate-pulse mb-6" />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[2/3] bg-[var(--card-bg)] rounded-lg" />
            <div className="mt-2 h-3 bg-[var(--card-bg)] rounded w-3/4" />
            <div className="mt-1 h-2 bg-[var(--card-bg)] rounded w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}
