"use client"

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from "recharts"

import { genreLabel } from "@/lib/labels"

interface GenreRadarProps {
  readonly data: Record<string, number>
}

export function GenreRadar({ data }: GenreRadarProps) {
  const chartData = Object.entries(data)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([genre, count]) => ({ genre: genreLabel(genre), count }))

  if (chartData.length < 3) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--muted)] text-sm">
        Pas assez de données (3 genres minimum)
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={chartData}>
        <PolarGrid stroke="var(--card-border)" />
        <PolarAngleAxis
          dataKey="genre"
          tick={{ fill: "var(--muted)", fontSize: 11 }}
        />
        <Radar
          dataKey="count"
          stroke="var(--accent)"
          fill="var(--accent)"
          fillOpacity={0.2}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
