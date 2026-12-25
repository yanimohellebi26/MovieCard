import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import { getCatalogue } from "@/lib/catalogue"
import { getMovieById } from "@/lib/supabase/queries/movies"
import { createClient } from "@/lib/supabase/server"

interface MovieLayoutProps {
  readonly params: Promise<{ id: string }>
  readonly children: ReactNode
}

/**
 * Checked here and not only in the page: once loading.tsx is on its way the answer is a 200,
 * and an unknown film must be a 404. The catalogue is cached, so this costs nothing.
 */
export default async function MovieLayout({ params, children }: MovieLayoutProps) {
  const { id } = await params
  const listed = (await getCatalogue()).some((f) => f.id === id)
  if (!listed && !(await getMovieById(await createClient(), id))) notFound()
  return children
}
