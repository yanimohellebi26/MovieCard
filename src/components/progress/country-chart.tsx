"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

import { countryLabel } from "@/lib/labels"

interface CountryChartProps {
  readonly data: Record<string, number>
}

export function CountryChart({ data }: CountryChartProps) {
  const chartData = Object.entries(data)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([country, count]) => ({ country: countryLabel(country), count }))

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--muted)] text-sm">
        Pas encore de données
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 60 }}>
        <XAxis type="number" tick={{ fill: "var(--muted)", fontSize: 11 }} />
        <YAxis
          type="category"
          dataKey="country"
          tick={{ fill: "var(--muted)", fontSize: 11 }}
          width={55}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--card-bg)",
            border: "1px solid var(--card-border)",
            borderRadius: 8,
            color: "var(--foreground)",
          }}
        />
        <Bar dataKey="count" fill="var(--accent)" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
