import type { Metadata } from "next"
import { CardGallery } from "@/components/cards/card-gallery"
import { ExampleBanner } from "@/components/layout/example-banner"
import { Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { exampleJournal } from "@/lib/journal/example"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Collection d'exemple, MovieCard", "Example collection, MovieCard") }
}

export default async function ExamplePage() {
  const [{ t }, films] = await Promise.all([getLanguage(), getCatalogue()])
  return (
    <>
      <SectionNav of="example" />
      <Page>
        <PageTitle title={t("Collection d'exemple", "Example collection")}>
          <ExampleBanner />
        </PageTitle>
        <CardGallery journal={exampleJournal()} films={films} />
      </Page>
    </>
  )
}
