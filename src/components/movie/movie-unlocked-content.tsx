import { AiNotice } from "@/components/ui/ai-notice"
import type { Movie } from "@/types"
import { Part, Points } from "@/components/layout/sheet"

/** Opened once the film has been seen: it gives the plot away. */
export function MovieUnlockedContent({ movie }: { readonly movie: Movie }) {
  const anecdotes = movie.anecdotes_post ?? []
  if (anecdotes.length === 0 && !movie.analysis) return null

  return (
    <div className="sheet mt-12 p-6 sm:p-10">
      <div className="max-w-[42rem] space-y-10">
        {movie.analysis && (
          <Part title="Après la séance">
            <p className="whitespace-pre-line">{movie.analysis}</p>
          </Part>
        )}
        {anecdotes.length > 0 && (
          <Part title="Anecdotes qui dévoilent l'intrigue">
            <Points items={anecdotes} />
          </Part>
        )}
        <AiNotice />
      </div>
    </div>
  )
}
