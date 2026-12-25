"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import { isDemoUser } from "@/lib/demo"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

interface AuthContextValue {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured()

  const [user, setUser] = useState<User | null>(null)
  // Without Supabase there is no session to wait for
  const [loading, setLoading] = useState(configured)

  useEffect(() => {
    if (!configured) return

    const supabase = createClient()

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(isDemoUser(session?.user) ? null : (session?.user ?? null))
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(isDemoUser(session?.user) ? null : (session?.user ?? null))
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [configured])

  const signOut = useCallback(async () => {
    if (!configured) return
    const supabase = createClient()
    await supabase.auth.signOut({ scope: "local" })
    setUser(null)
  }, [configured])

  return (
    <AuthContext value={{ user, loading, signOut }}>
      {children}
    </AuthContext>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
