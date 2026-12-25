import Link from "next/link"
import { getLanguage } from "@/lib/i18n/server"

/** On the example pages: this is not the reader's own collection. */
export async function ExampleBanner() {
  const { t } = await getLanguage()
  return (
    <p>
      {t(
        "Trente films vus en dix-huit semaines, pour montrer ce que cela donne. La vôtre commence vide.",
        "Thirty films watched over eighteen weeks, to show what it looks like. Yours starts empty."
      )}{" "}
      <Link href="/collection" className="text-link lone-link">{t("Aller à ma collection", "Go to my collection")}</Link>
    </p>
  )
}
