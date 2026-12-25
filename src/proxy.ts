import { NextResponse, type NextRequest } from "next/server"
import { isDemoUser } from "@/lib/demo"
import { updateSession } from "@/lib/supabase/middleware"

/** Every page is open: this only keeps the session of an account fresh. */
export async function proxy(request: NextRequest) {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("http")
  // Nearly everyone comes without an account: no session, nothing to refresh.
  const hasSession = request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))
  if (!configured || !hasSession) return NextResponse.next({ request })

  const { user, supabaseResponse } = await updateSession(request)
  const { pathname } = request.nextUrl
  if (user && !isDemoUser(user) && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/", request.url))
  }
  return supabaseResponse
}

export const config = {
  matcher: ["/((?!_next/|api/keepalive|icons/|.*\\.(?:ico|svg|png|jpg|webp|json|txt|xml)$).*)"],
}
