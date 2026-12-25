import type { Metadata } from "next"
import { ExampleBanner } from "@/components/layout/example-banner"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { RecapView } from "@/components/progress/recap-view"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { exampleJournal } from "@/lib/journal/example"
import { recapOf } from "@/lib/journal/summary"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Année d'exemple, MovieCard", "Example year, MovieCard") }
}

export default async function ExampleRecapPage() {
  const [{ t }, films] = await Promise.all([getLanguage(), getCatalogue()])
  const journal = exampleJournal()
  // Early in January the example has films of the year before only: show the year of the last one.
  const year = new Date(journal[0].watchedAt!).getFullYear()
  return (
    <>
      <SectionNav of="example" />
      <Page>
        <PageTitle title={t(`Année d'exemple, ${year}`, `Example year, ${year}`)}>
          <ExampleBanner />
        </PageTitle>
        <RecapView recap={recapOf(journal, films, year)} />
      </Page>
    </>
  )
}
