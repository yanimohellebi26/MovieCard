import type { Metadata } from "next"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { OwnRecap, RecapView } from "@/components/progress/recap-view"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { accountJournal } from "@/lib/journal/account"
import { recapOf } from "@/lib/journal/summary"
import { getAccount } from "@/lib/supabase/account"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Mon année, MovieCard", "My year, MovieCard"),
    description: t("Vos films de l'année, mois par mois.", "Your films of the year, month by month."),
  }
}

export default async function RecapPage() {
  const [{ t }, { supabase, account }, films] = await Promise.all([getLanguage(), getAccount(), getCatalogue()])
  const year = new Date().getFullYear()

  return (
    <>
      <SectionNav of="collection" />
      <Page>
        <PageTitle title={t(`Mon année ${year}`, `My ${year}`)} />
        {account ? (
          <RecapView recap={recapOf(await accountJournal(supabase, account.id), films, year)} />
        ) : (
          <OwnRecap films={films} year={year} />
        )}
      </Page>
    </>
  )
}
