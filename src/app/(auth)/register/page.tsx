"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"
import { Page, PageTitle } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function RegisterPage() {
  const router = useRouter()

  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function validate(): string | null {
    if (displayName.trim().length < 2) return "Le nom doit compter au moins 2 caractères"
    if (password.length < 8) return "Le mot de passe doit compter au moins 8 caractères"
    if (password !== confirmPassword) return "Les deux mots de passe sont différents"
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

    if (!isSupabaseConfigured()) {
      setError("Supabase n'est pas configuré : ajoutez les variables d'environnement dans .env.local")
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
          ? "Un compte existe déjà avec cette adresse e-mail"
          : "Le compte n'a pas pu être créé. Vérifiez l'adresse e-mail et réessayez."
      )
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <Page className="max-w-lg">
        <PageTitle title="Créer un compte">
          <p>Pour garder vos cartes et votre progression d&apos;un appareil à l&apos;autre.</p>
        </PageTitle>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            label="Nom affiché"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            autoComplete="name"
          />

          <Input
            label="Adresse e-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Input
            label="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          <Input
            label="Confirmer le mot de passe"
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
            {loading ? "Création…" : "Créer mon compte"}
          </Button>
        </form>

        <p className="mt-6 text-[0.9375rem] text-muted">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-link">
            Se connecter
          </Link>
        </p>
    </Page>
  )
}
