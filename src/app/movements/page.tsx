import { createClient } from "@/lib/supabase/server"
import { getMovements } from "@/lib/supabase/queries/movements"
import Link from "next/link"
import { ArrowRight, Globe, Calendar } from "lucide-react"
import type { Movement } from "@/types"

export const metadata = {
  title: "Mouvements cinematographiques | MovieCard",
  description: "Decouvrez les grands mouvements qui ont forge le cinema mondial",
}

const MOVEMENT_COLORS: Record<string, string> = {
  "expressionnisme-allemand": "#c0392b",
  "cinema-sovietique": "#e74c3c",
  "realisme-poetique": "#3498db",
  "neorealisme-italien": "#27ae60",
  "nouvelle-vague": "#2980b9",
  "free-cinema": "#8e44ad",
  "cinema-novo": "#16a085",
  "nouvel-hollywood": "#f39c12",
  "cinema-verite": "#d35400",
  "new-german-cinema": "#c0392b",
  "cinema-iranien": "#1abc9c",
  "dogme-95": "#e74c3c",
  "cinema-coreen": "#2ecc71",
  "cinema-hongkongais": "#e67e22",
  "mumblecore": "#9b59b6",
  "cinema-roumain": "#34495e",
  "afrofuturisme": "#f1c40f",
  "cinema-senegalais": "#e74c3c",
  "cinema-japonais": "#e84393",
  "cinema-taiwanais": "#00b894",
  "blaxploitation": "#fdcb6e",
  "cinema-direct": "#6c5ce7",
}

export default async function MovementsPage() {
  const supabase = await createClient()
  let movements: Movement[] = []

  try {
    movements = await getMovements(supabase)
  } catch {
    // Table may not exist yet if migration hasn't been run
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">
          Mouvements cinematographiques
        </h1>
        <p className="text-[var(--muted)] mt-2 max-w-2xl">
          Du cinema muet a aujourd&apos;hui, explorez les courants artistiques qui ont
          revolutionne le septieme art et apprenez a reconnaitre leur influence.
        </p>
      </div>

      {movements.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {movements.map((movement, i) => (
            <MovementCard key={movement.id} movement={movement} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}

function MovementCard({ movement, index }: { readonly movement: Movement; readonly index: number }) {
  const color = MOVEMENT_COLORS[movement.slug] ?? "#f59e0b"

  return (
    <Link
      href={`/movements/${movement.slug}`}
      className="group block rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 hover:border-[var(--accent)]/30 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--accent)]/5"
    >
      {/* Color accent bar */}
      <div
        className="h-1 w-12 rounded-full mb-4 group-hover:w-20 transition-all duration-500"
        style={{ backgroundColor: color }}
      />

      <h2 className="text-lg font-bold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
        {movement.name}
      </h2>
      {movement.name_fr !== movement.name && (
        <p className="text-xs text-[var(--muted)] font-display mt-0.5">
          {movement.name_fr}
        </p>
      )}

      <div className="flex items-center gap-3 mt-3 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {movement.period}
        </span>
        <span className="flex items-center gap-1">
          <Globe className="w-3 h-3" />
          {movement.country.join(", ")}
        </span>
      </div>

      <p className="text-sm text-[var(--muted)] mt-3 line-clamp-3 leading-relaxed">
        {movement.description}
      </p>

      {movement.key_characteristics.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {movement.key_characteristics.slice(0, 3).map((char) => (
            <span
              key={char}
              className="text-[10px] px-2 py-0.5 rounded-full border border-[var(--card-border)] text-[var(--muted)]"
            >
              {char}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 mt-4 text-xs text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity">
        Explorer
        <ArrowRight className="w-3 h-3" />
      </div>
    </Link>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-4">
        <Globe className="w-8 h-8 text-[var(--accent)]" />
      </div>
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
        Bientot disponible
      </h2>
      <p className="text-[var(--muted)] max-w-md mx-auto">
        Les mouvements cinematographiques sont en cours de preparation.
        Revenez bientot pour explorer l&apos;histoire du cinema.
      </p>
    </div>
  )
}
