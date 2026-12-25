import type { Metadata } from "next"
import Link from "next/link"
import { Page, PageTitle } from "@/components/layout/page"
import { Part } from "@/components/layout/sheet"
import { getLanguage } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLanguage()
  return {
    title: t("Vos données, MovieCard", "Your data, MovieCard"),
    description: t("Ce que MovieCard garde, et où.", "What MovieCard keeps, and where."),
  }
}

export default async function PrivacyPage() {
  const { t } = await getLanguage()
  return (
    <Page className="max-w-3xl">
      <PageTitle title={t("Vos données", "Your data")}>
        <p>{t("Pas de publicité, pas de mesure d'audience, pas de compte à créer.", "No ads, no analytics, no account to create.")}</p>
      </PageTitle>
      <div className="sheet space-y-9 p-6 sm:p-10">
        <Part title={t("Dans votre navigateur", "In your browser")}>
          <p>
            {t(
              "Vos films, vos cartes, vos notes, vos avis et votre conversation avec CinéBot sont gardés dans le stockage de ce navigateur. La langue choisie est gardée dans un cookie. Vos avis ne quittent jamais votre appareil.",
              "Your films, cards, ratings, reviews and CinéBot conversation are kept in this browser's storage. The language you chose is kept in a cookie. Your reviews never leave your device."
            )}
          </p>
          <p className="mt-3">
            {t(
              "Chaque navigateur a sa propre collection : celui qui s'ouvre dans Instagram n'est pas Safari ni Chrome. Certains navigateurs effacent aussi ce stockage après quelques jours sans visite.",
              "Each browser has its own collection: the one that opens inside Instagram is not Safari or Chrome. Some browsers also clear this storage after a few days without a visit."
            )}
          </p>
          <p className="mt-3">
            <Link href="/profile" className="text-link lone-link">{t("Tout effacer", "Erase everything")}</Link>
          </p>
        </Part>
        <Part title={t("Quand vous écrivez à CinéBot", "When you write to CinéBot")}>
          <p>
            {t(
              "Votre question, les dix derniers messages et la liste des films que vous avez vus, avec leurs notes, partent vers notre serveur puis vers Google (Vertex AI), qui écrit la réponse. MovieCard ne les enregistre pas. N'y écrivez rien de personnel.",
              "Your question, the last ten messages and the list of films you have watched, with their ratings, go to our server and then to Google (Vertex AI), which writes the answer. MovieCard does not store them. Do not write anything personal there."
            )}
          </p>
          <p className="mt-3">
            {t(
              "Votre adresse IP sert à limiter le nombre de messages. Elle est comptée en mémoire, ou en base sous une forme chiffrée qui expire.",
              "Your IP address is used to limit the number of messages. It is counted in memory, or in the database in a hashed form that expires."
            )}
          </p>
        </Part>
        <Part title={t("Les autres services", "Other services")}>
          <p>
            {t(
              "Le site est hébergé par Vercel, sa base de films par Supabase, à Francfort. Les affiches viennent de TMDB : votre navigateur les demande à ses serveurs, qui voient votre adresse IP.",
              "The site is hosted by Vercel, its film database by Supabase, in Frankfurt. Posters come from TMDB: your browser asks its servers for them, and they see your IP address."
            )}
          </p>
        </Part>
        <Part title={t("Les comptes déjà ouverts", "Accounts that already exist")}>
          <p>
            {t(
              "Leur adresse e-mail, leurs films, leurs cartes et leurs avis sont dans la base Supabase. Pour les faire supprimer, écrivez-moi.",
              "Their email address, films, cards and reviews are in the Supabase database. To have them deleted, write to me."
            )}
          </p>
        </Part>
        <p>
          {t("Site personnel de Yani Mohellebi.", "A personal project by Yani Mohellebi.")}{" "}
          <a href="https://yanimohellebi.tech/contact" className="text-link">{t("Me contacter", "Contact me")}</a>
        </p>
      </div>
    </Page>
  )
}
