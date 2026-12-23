"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"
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
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Créer un compte</h1>
          <p className="mt-2 text-[var(--muted)]">
            Commencez votre collection de cartes
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Nom affiché"
            type="text"
            placeholder="Votre nom ou pseudo"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            autoComplete="name"
          />

          <Input
            label="Adresse e-mail"
            type="email"
            placeholder="vous@exemple.fr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Input
            label="Mot de passe"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          <Input
            label="Confirmer le mot de passe"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          {error && (
            <p className="text-sm text-red-400 bg-red-950/30 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <Button type="submit" loading={loading} className="mt-2">
            Créer mon compte
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-[var(--accent)] hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
