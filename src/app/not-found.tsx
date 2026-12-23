import type { Metadata } from "next"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { buttonClass } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page introuvable, MovieCard" }

export default function NotFound() {
  return (
    <Page>
      <PageTitle title="Cette page n'est pas à l'affiche">
        <p>L&apos;adresse est fausse ou le film n&apos;est plus au catalogue.</p>
      </PageTitle>
      <div className="flex flex-wrap gap-3">
        <Link href="/catalog" className={buttonClass()}>Voir le catalogue</Link>
        <Link href="/" className={buttonClass("secondary")}>Retour à l&apos;accueil</Link>
      </div>
    </Page>
  )
}
