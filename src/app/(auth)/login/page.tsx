"use client"

import { Suspense, useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"
import { Page, PageTitle } from "@/components/layout/page"
import { Button, buttonClass } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  )
}

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Only a path of this site: "//example.org" would leave it.
  const requested = searchParams.get("redirect") ?? "/"
  const redirect = /^\/(?![/\\])/.test(requested) ? requested : "/"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "visitor"
      ? "Le compte de démonstration ne répond pas. Réessayez dans une minute."
      : null
  )
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!isSupabaseConfigured()) {
      setError("Supabase n'est pas configuré : ajoutez les variables d'environnement dans .env.local")
      return
    }

    setLoading(true)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError(
        authError.message === "Invalid login credentials"
          ? "Adresse e-mail ou mot de passe incorrect"
          : "La connexion a échoué. Réessayez dans un instant."
      )
      setLoading(false)
      return
    }

    router.push(redirect)
    router.refresh()
  }

  async function handleGoogleLogin() {
    if (!isSupabaseConfigured()) {
      setError("Supabase n'est pas configuré : ajoutez les variables d'environnement dans .env.local")
      return
    }
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/callback?redirect=${encodeURIComponent(redirect)}`,
      },
    })
  }

  return (
    <Page className="max-w-5xl">
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        <div>
          <PageTitle title="Connexion">
            <p>Retrouvez votre collection et votre progression.</p>
          </PageTitle>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
              autoComplete="current-password"
            />
            {error && <p role="alert" className="text-sm text-error">{error}</p>}
            <Button type="submit" loading={loading}>{loading ? "Connexion…" : "Se connecter"}</Button>
            <Button variant="secondary" onClick={handleGoogleLogin}>Continuer avec Google</Button>
          </form>
          <p className="mt-6 text-[0.9375rem] text-muted">
            Pas encore de compte ? <Link href="/register" className="text-link">Créer un compte</Link>
          </p>
        </div>

        <div className="sheet self-start p-7 sm:p-9">
          <h2 className="poster-type text-4xl">Visiter sans compte</h2>
          <p className="mt-4 leading-relaxed text-muted">
            Une collection de démonstration déjà commencée. Vous pouvez tirer des films, gagner des cartes et interroger
            CinéBot ; ce que vous gagnez reste dans ce navigateur.
          </p>
          {/* A plain link: this address opens a session, it must not be fetched ahead. */}
          <a href="/visiteur" className={buttonClass("primary", "mt-6")}>Explorer en visiteur</a>
        </div>
      </div>
    </Page>
  )
}
