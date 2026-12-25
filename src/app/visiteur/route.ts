import { NextResponse, type NextRequest } from "next/server"

/** Former entry of the visitor mode, still linked from elsewhere: it now leads to the example. */
export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL("/example", request.url), 308)
}
