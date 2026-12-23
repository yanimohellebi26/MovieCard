import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { CardGallery } from "@/components/cards/card-gallery"
import { Notice, Page, PageTitle } from "@/components/layout/page"
import { SectionNav } from "@/components/layout/section-nav"
import { getCatalogue } from "@/lib/catalogue"
import { isDemoUser } from "@/lib/demo"
import { getCardsByUser } from "@/lib/supabase/queries/cards"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Ma collection, MovieCard" }

export default async function CollectionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login?redirect=/collection")

  const [cards, films] = await Promise.all([getCardsByUser(supabase, user.id), getCatalogue()])
  const held = new Set(cards.map((c) => c.movie_id))

  return (
    <>
      <SectionNav of="collection" />
      <Page>
        <PageTitle title="Ma collection">
          <p>Une carte par film vu. Ouvrez-en une pour la voir en grand et la télécharger.</p>
        </PageTitle>
        {films.length === 0 ? (
          <Notice title="Le catalogue ne répond pas">
            <p>Vos cartes ne sont pas perdues. Rechargez la page dans quelques minutes.</p>
          </Notice>
        ) : (
          <CardGallery
            cards={cards}
            films={films.filter((f) => held.has(f.id))}
            total={films.length}
            visitor={isDemoUser(user)}
          />
        )}
      </Page>
    </>
  )
}
