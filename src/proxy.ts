import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

// Routes that require authentication
const protectedRoutes = ["/collection", "/progress", "/chat", "/profile"]

export async function proxy(request: NextRequest) {
  // Skip Supabase if env vars are not configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl || supabaseUrl.startsWith("your_")) {
    return NextResponse.next({ request })
  }

  const { user, supabaseResponse } = await updateSession(request)
  const { pathname } = request.nextUrl

  // Check if route requires auth
  const isProtectedRoute = protectedRoutes.some((route) => pathname === route)
  const isReviewPage = pathname.match(/^\/movie\/[^/]+\/review/)

  if ((isProtectedRoute || isReviewPage) && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/login"
    loginUrl.searchParams.set("redirect", pathname)
    return Response.redirect(loginUrl)
  }

  // Redirect authenticated users away from auth pages
  if (user && (pathname === "/login" || pathname === "/register")) {
    const homeUrl = request.nextUrl.clone()
    homeUrl.pathname = "/"
    return Response.redirect(homeUrl)
  }

  return supabaseResponse
}
