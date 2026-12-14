"use client"

import Link from "next/link"
import { useAuth } from "@/lib/hooks/use-auth"
import { isDemoUser } from "@/lib/demo"

/** Shown while the demo account is open: says what it is and how to leave it. */
export function VisitorBanner() {
  const { user, signOut } = useAuth()
  if (!isDemoUser(user)) return null

  return (
    <div className="border-b border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-2 text-center text-sm text-[var(--foreground)]">
      Visitor mode: you are browsing a demo collection. Nothing you do here is saved.{" "}
      <Link
        href="/register"
        onClick={() => void signOut()}
        className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
      >
        Create my account
      </Link>
    </div>
  )
}
