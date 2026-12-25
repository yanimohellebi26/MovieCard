import type { Metadata } from "next"
import { ExampleBanner } from "@/components/layout/example-banner"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { ProgressView } from "@/components/progress/progress-view"
import { getCatalogue, getFilmSets } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { exampleJournal } from "@/lib/journal/example"
import { progressOf } from "@/lib/journal/summary"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Progression d'exemple, MovieCard", "Example progress, MovieCard") }
}

export default async function ExampleProgressPage() {
  const [{ t }, films, sets] = await Promise.all([getLanguage(), getCatalogue(), getFilmSets()])
  return (
    <>
      <SectionNav of="example" />
      <Page>
        <PageTitle title={t("Progression d'exemple", "Example progress")}>
          <ExampleBanner />
        </PageTitle>
        <ProgressView progress={progressOf(exampleJournal(), films, sets)} />
      </Page>
    </>
  )
}
