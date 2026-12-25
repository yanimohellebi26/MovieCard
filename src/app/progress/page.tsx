import type { Metadata } from "next"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { OwnProgress, ProgressView } from "@/components/progress/progress-view"
import { getCatalogue, getFilmSets } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { accountJournal } from "@/lib/journal/account"
import { progressOf } from "@/lib/journal/summary"
import { getAccount } from "@/lib/supabase/account"
import { getAchievements } from "@/lib/supabase/queries/achievements"
import { getStreak } from "@/lib/supabase/queries/streaks"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Ma progression, MovieCard", "My progress, MovieCard") }
}

export default async function ProgressPage() {
  const [{ t }, { supabase, account }, films, sets] = await Promise.all([
    getLanguage(), getAccount(), getCatalogue(), getFilmSets(),
  ])

  async function ofAccount(id: string) {
    const [journal, streak, achievements] = await Promise.all([
      accountJournal(supabase, id), getStreak(supabase, id), getAchievements(supabase, id),
    ])
    return progressOf(journal, films, sets, {
      bestWeeks: streak?.best_weekly ?? 0,
      badges: achievements.map((a) => a.badge_key),
    })
  }

  return (
    <>
      <SectionNav of="collection" />
      <Page>
        <PageTitle title={t("Ma progression", "My progress")} />
        {account ? <ProgressView progress={await ofAccount(account.id)} /> : <OwnProgress films={films} sets={sets} />}
      </Page>
    </>
  )
}
