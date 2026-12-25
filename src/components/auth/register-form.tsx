"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n/client"

/** Only shown while sign-ups are open (see lib/signup.ts). */
export function RegisterForm() {
  const { t } = useLanguage()
  const router = useRouter()

  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function validate(): string | null {
    if (displayName.trim().length < 2) return t("Le nom doit compter au moins 2 caractères.", "The name needs at least 2 characters.")
    if (password.length < 8) return t("Le mot de passe doit compter au moins 8 caractères.", "The password needs at least 8 characters.")
    if (password !== confirmPassword) return t("Les deux mots de passe sont différents.", "The two passwords are different.")
    return null
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    const { createClient, isSupabaseConfigured } = await import("@/lib/supabase/client")
    if (!isSupabaseConfigured()) {
      setError(t("Les comptes ne sont pas disponibles.", "Accounts are not available."))
      return
    }

    setLoading(true)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName.trim(),
        },
      },
    })

    if (authError) {
      setError(
        authError.code === "user_already_exists"
          ? t("Un compte existe déjà avec cette adresse e-mail.", "An account already uses this email address.")
          : t("Le compte n'a pas pu être créé. Vérifiez l'adresse e-mail et réessayez.", "The account could not be created. Check the email address and try again.")
      )
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        label={t("Nom affiché", "Display name")}
        type="text"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
        autoComplete="name"
      />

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
        autoComplete="new-password"
      />

      <Input
        label={t("Confirmer le mot de passe", "Confirm the password")}
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        autoComplete="new-password"
      />

      {error && (
        <p role="alert" className="text-sm text-error">{error}</p>
      )}

      <Button type="submit" loading={loading} className="mt-2">
        {loading ? t("Création…", "Creating…") : t("Créer mon compte", "Create my account")}
      </Button>
    </form>
  )
}
