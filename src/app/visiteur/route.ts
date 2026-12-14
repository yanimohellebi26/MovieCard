import { NextResponse, type NextRequest } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"
import { DEMO_EMAIL, DEMO_USER_ID } from "@/lib/demo"

export const dynamic = "force-dynamic"

/**
 * Opens the demo account. The password lives only in the server environment
 * (DEMO_USER_PASSWORD). If someone changed it, the service role puts it back.
 */
export async function GET(request: NextRequest) {
  const failure = new URL("/login?error=visitor", request.url)
  const password = process.env.DEMO_USER_PASSWORD
  if (!password) return NextResponse.redirect(failure)

  const supabase = await createClient()
  let { error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password })

  if (error) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceKey) return NextResponse.redirect(failure)
    const admin = createAdminClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const reset = await admin.auth.admin.updateUserById(DEMO_USER_ID, { password })
    if (reset.error) return NextResponse.redirect(failure)
    ;({ error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password }))
    if (error) return NextResponse.redirect(failure)
  }

  return NextResponse.redirect(new URL("/collection", request.url))
}
