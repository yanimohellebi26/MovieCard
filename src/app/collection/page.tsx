import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCardsByUser, countCardsByRarity } from "@/lib/supabase/queries/cards"
import { getMoviesByIds } from "@/lib/supabase/queries/movies"
import { RARITY_LABELS, RARITY_COLORS } from "@/lib/card-engine/constants"
import { CardGallery } from "@/components/cards/card-gallery"
import type { Rarity } from "@/types"

export default async function CollectionPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?redirect=/collection")

  const [cards, rarityCounts] = await Promise.all([
    getCardsByUser(supabase, user.id),
    countCardsByRarity(supabase, user.id),
  ])

  const movieIds = [...new Set(cards.map((c) => c.movie_id))]
  const movies = movieIds.length > 0 ? await getMoviesByIds(supabase, movieIds) : []
  const movieMap = new Map(movies.map((m) => [m.id, m]))

  const totalCards = Object.values(rarityCounts).reduce((s, n) => s + n, 0)

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            Ma collection
          </h1>
          <p className="text-[var(--muted)] mt-1">
            {totalCards} {totalCards === 1 ? "carte" : "cartes"}
          </p>
        </div>

        {/* Rarity stats */}
        {totalCards > 0 && (
          <div className="flex flex-wrap gap-3">
            {(Object.entries(rarityCounts) as [Rarity, number][])
              .filter(([, count]) => count > 0)
              .map(([rarity, count]) => (
                <span
                  key={rarity}
                  className="text-xs font-medium px-2 py-1 rounded-full"
                  style={{
                    color: RARITY_COLORS[rarity],
                    backgroundColor: `${RARITY_COLORS[rarity]}15`,
                  }}
                >
                  {RARITY_LABELS[rarity]}: {count}
                </span>
              ))}
          </div>
        )}
      </div>

      <CardGallery cards={cards} movies={movieMap} />
    </div>
  )
}
