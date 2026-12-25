"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/client"

export function LogoutButton() {
  const router = useRouter()
  const { t } = useLanguage()

  async function handleLogout() {
    const { createClient } = await import("@/lib/supabase/client")
    const supabase = createClient()
    await supabase.auth.signOut({ scope: "local" })
    router.push("/")
    router.refresh()
  }

  return (
    <Button variant="secondary" onClick={handleLogout}>
      {t("Se déconnecter", "Sign out")}
    </Button>
  )
}
