"use client"

import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

export function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut({ scope: "local" })
    router.push("/")
    router.refresh()
  }

  return (
    <Button variant="danger" onClick={handleLogout} className="w-full">
      Se déconnecter
    </Button>
  )
}
