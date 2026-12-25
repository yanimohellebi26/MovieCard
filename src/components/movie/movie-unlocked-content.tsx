import { Part, Points } from "@/components/layout/sheet"
import { AiNotice } from "@/components/ui/ai-notice"
import { FrenchNote } from "@/components/ui/french-note"
import { getReader } from "@/lib/english"
import { getLanguage } from "@/lib/i18n/server"
import type { Movie } from "@/types"

/** Opened once the film has been seen: it gives the plot away. */
export async function MovieUnlockedContent({ movie }: { readonly movie: Movie }) {
  const { lang, t } = await getLanguage()
  const read = await getReader("films", lang)
  const anecdotes = movie.anecdotes_post ?? []
  if (anecdotes.length === 0 && !movie.analysis) return null

  return (
    <div className="sheet mt-12 p-6 sm:p-10">
      <div className="max-w-[42rem] space-y-10">
        {/* These notes are written when the first account sees the film: they may have no translation. */}
        <FrenchNote
          read={read}
          texts={movie.analysis ? [movie.analysis, ...anecdotes] : anecdotes}
          question={`I have just seen ${movie.title} (${movie.year}). What does the ending mean?`}
        >
          These notes are in French for now.
        </FrenchNote>
        {movie.analysis && (
          <Part title={t("Après la séance", "After watching")}>
            <p className="whitespace-pre-line" {...read(movie.analysis)} />
          </Part>
        )}
        {anecdotes.length > 0 && (
          <Part title={t("Anecdotes qui dévoilent l'intrigue", "Trivia with spoilers")}>
            <Points read={read} items={anecdotes} />
          </Part>
        )}
        <AiNotice />
      </div>
    </div>
  )
}
