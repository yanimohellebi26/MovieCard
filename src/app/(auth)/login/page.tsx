"use client"

import { Suspense, useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const FILM_QUOTES = [
  { quote: "Cinema is the most beautiful fraud in the world.", author: "Jean-Luc Godard" },
  { quote: "A film is a petrified fountain of thought.", author: "Jean Cocteau" },
  { quote: "Cinema is a matter of what's in the frame and what's out.", author: "Martin Scorsese" },
  { quote: "Every great film should seem new every time you see it.", author: "Roger Ebert" },
]

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-10rem)] flex items-center justify-center"><div className="animate-pulse text-[var(--muted)]">Loading...</div></div>}>
      <LoginContent />
    </Suspense>
  )
}

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") ?? "/"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "visitor"
      ? "The demo account is unavailable right now. Please try again in a minute."
      : null
  )
  const [loading, setLoading] = useState(false)

  // Pick a deterministic quote based on the day
  const quote = FILM_QUOTES[new Date().getDate() % FILM_QUOTES.length]

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured yet. Add the environment variables in .env.local")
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
          ? "Incorrect email or password"
          : authError.message
      )
      setLoading(false)
      return
    }

    router.push(redirect)
    router.refresh()
  }

  async function handleGoogleLogin() {
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured yet. Add the environment variables in .env.local")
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
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background texture */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/[0.03] via-transparent to-[var(--accent)]/[0.02]" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-[var(--accent)]/[0.02] blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Branding */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 mb-6">
            <span className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[var(--accent)]">
                <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M2 8h20M2 16h20M7 4v16M17 4v16" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
                <polygon points="10 9.5 16 12 10 14.5" fill="currentColor" />
              </svg>
            </span>
          </div>
          <h1 className="font-display text-4xl text-[var(--foreground)]">Sign In</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Get back to your collection and stats
          </p>
        </motion.div>

        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-[var(--card-bg)]/50 border border-[var(--card-border)] rounded-2xl p-6 backdrop-blur-sm"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            {error && (
              <p className="text-sm text-red-400 bg-red-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <Button type="submit" loading={loading} className="mt-1">
              Sign in
            </Button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--card-border)]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[var(--card-bg)] px-2 text-[var(--muted)]">or</span>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={handleGoogleLogin}
            className="w-full"
            type="button"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="opacity-60">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </Button>

          <a
            href="/visiteur"
            className="mt-3 flex w-full items-center justify-center rounded-xl border border-[var(--accent)]/40 px-4 py-2.5 text-sm font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/10"
          >
            Explore as a visitor
          </a>
          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            A demo collection, read-only. No account needed.
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="mt-5 text-center text-sm text-[var(--muted)]"
        >
          No account?{" "}
          <Link href="/register" className="text-[var(--accent)] hover:underline">
            Sign up
          </Link>
        </motion.p>

        {/* Film quote */}
        <motion.blockquote
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-10 text-center"
        >
          <p className="font-display text-sm text-[var(--muted)]/60 leading-relaxed">
            &laquo; {quote.quote} &raquo;
          </p>
          <cite className="text-xs text-[var(--muted)]/40 not-italic mt-1 block">
            — {quote.author}
          </cite>
        </motion.blockquote>
      </div>
    </div>
  )
}
