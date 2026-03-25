export default function ChallengesLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-8 w-48 bg-[var(--card-border)] rounded mb-2" />
      <div className="h-4 w-80 bg-[var(--card-border)] rounded mb-8" />

      <div className="h-9 w-60 bg-[var(--card-border)] rounded-lg mb-6" />

      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6">
            <div className="h-6 w-64 bg-[var(--card-border)] rounded mb-2" />
            <div className="h-4 w-96 bg-[var(--card-border)] rounded mb-4" />
            <div className="h-2 bg-[var(--card-border)] rounded-full mb-4" />
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="aspect-[2/3] bg-[var(--card-border)] rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
