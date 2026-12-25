import type { Metadata } from "next"
import Link from "next/link"
import { CardGallery } from "@/components/cards/card-gallery"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { getLanguage } from "@/lib/i18n/server"
import { accountJournal } from "@/lib/journal/account"
import { getAccount } from "@/lib/supabase/account"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return { title: t("Ma collection, MovieCard", "My collection, MovieCard") }
}

export default async function CollectionPage() {
  const [{ t }, { supabase, account }, films] = await Promise.all([getLanguage(), getAccount(), getCatalogue()])
  const journal = account ? await accountJournal(supabase, account.id) : undefined

  return (
    <>
      <SectionNav of="collection" />
      <Page>
        <PageTitle title={t("Ma collection", "My collection")}>
          <p>
            {t(
              "Une carte par film vu. Ouvrez-en une pour la voir en grand et la télécharger.",
              "One card for each film watched. Open one to see it full size and download it."
            )}
          </p>
          {!account && (
            <p className="mt-2 text-sm">
              {t("Elle est gardée sur cet appareil, sans compte.", "It is kept on this device, with no account.")}{" "}
              <Link href="/profile" className="text-link">{t("Gérer ou effacer", "Manage or erase")}</Link>
            </p>
          )}
        </PageTitle>
        {films.length === 0 ? (
          <Notice title={t("Le catalogue ne répond pas", "The catalog is not responding")}>
            <p>
              {t(
                "Vos cartes ne sont pas perdues. Rechargez la page dans quelques minutes.",
                "Your cards are not lost. Reload the page in a few minutes."
              )}
            </p>
          </Notice>
        ) : (
          <CardGallery journal={journal} films={films} />
        )}
      </Page>
    </>
  )
}
