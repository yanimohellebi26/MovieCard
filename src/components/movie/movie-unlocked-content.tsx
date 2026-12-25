import { Part, Points } from "@/components/layout/sheet"
import { AiNotice } from "@/components/ui/ai-notice"
import { FrenchNote } from "@/components/ui/french-note"
import { getLanguage } from "@/lib/i18n/server"
import type { Movie } from "@/types"

/** Opened once the film has been seen: it gives the plot away. */
export async function MovieUnlockedContent({ movie }: { readonly movie: Movie }) {
  const { t } = await getLanguage()
  const anecdotes = movie.anecdotes_post ?? []
  if (anecdotes.length === 0 && !movie.analysis) return null

  return (
    <div className="sheet mt-12 p-6 sm:p-10">
      <div className="max-w-[42rem] space-y-10">
        <FrenchNote question={`I have just seen ${movie.title} (${movie.year}). What does the ending mean?`}>
          These notes are in French for now.
        </FrenchNote>
        {movie.analysis && (
          <Part title={t("Après la séance", "After watching")}>
            <p lang="fr" className="whitespace-pre-line">{movie.analysis}</p>
          </Part>
        )}
        {anecdotes.length > 0 && (
          <Part title={t("Anecdotes qui dévoilent l'intrigue", "Trivia with spoilers")}>
            <Points lang="fr" items={anecdotes} />
          </Part>
        )}
        <AiNotice />
      </div>
    </div>
  )
}
