"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n/client"

/** `redirect` is a path of this site, checked by the page. */
export function LoginForm({ redirect }: { readonly redirect: string }) {
  const { t } = useLanguage()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { createClient, isSupabaseConfigured } = await import("@/lib/supabase/client")
    const failure = isSupabaseConfigured()
      ? (await createClient().auth.signInWithPassword({ email, password })).error
      : { code: "not_configured" }

    if (failure) {
      setError(
        failure.code === "invalid_credentials"
          ? t("Adresse e-mail ou mot de passe incorrect.", "Wrong email address or password.")
          : t("La connexion a échoué. Réessayez dans un instant.", "Signing in failed. Try again in a moment.")
      )
      setLoading(false)
      return
    }
    router.push(redirect)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        label={t("Adresse e-mail", "Email address")}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />
      <Input
        label={t("Mot de passe", "Password")}
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
      />
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      <Button type="submit" loading={loading}>{loading ? t("Connexion…", "Signing in…") : t("Se connecter", "Sign in")}</Button>
    </form>
  )
}
