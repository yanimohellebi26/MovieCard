"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { isDemoUser } from "@/lib/demo"

/** Shown while the demo account is open: says what it is and how to leave it. */
export function VisitorBanner() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  if (!isDemoUser(user)) return null

  async function leave() {
    await signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <div className="border-b border-rule bg-card-bg px-4 py-2 text-center text-sm text-muted">
      Mode visiteur : collection de démonstration. Vos cartes restent dans ce navigateur.{" "}
      <Link href="/register" onClick={() => void signOut()} className="text-link">
        Créer mon compte
      </Link>{" "}
      <button type="button" onClick={() => void leave()} className="text-link ml-2 cursor-pointer">
        Quitter
      </button>
    </div>
  )
}
