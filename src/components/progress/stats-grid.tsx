interface StatsGridProps {
  readonly totalWatched: number
  readonly totalHours: number
  readonly avgRating: number
  readonly collectionPercent: number
}

export function StatsGrid({
  totalWatched,
  totalHours,
  avgRating,
  collectionPercent,
}: StatsGridProps) {
  const stats = [
    { label: "Films vus", value: totalWatched, suffix: "" },
    {
      label: "Temps de visionnage",
      value: totalHours,
      suffix: " h",
    },
    { label: "Note moyenne", value: avgRating.toFixed(1).replace(".", ","), suffix: "/10" },
    { label: "Collection", value: collectionPercent, suffix: " %" },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-4 text-center"
        >
          <p className="text-2xl font-bold text-[var(--foreground)]">
            {stat.value}
            <span className="text-sm font-normal text-[var(--muted)]">
              {stat.suffix}
            </span>
          </p>
          <p className="text-xs text-[var(--muted)] mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  )
}
