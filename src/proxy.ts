import { NextResponse, type NextRequest } from "next/server";

/** Only sends away whoever has no login cookie. Who the person is, AdminGate asks the API. */
export function proxy(request: NextRequest) {
  // The access cookie may have expired, and the page renews it.
  if (request.cookies.has("refresh_token")) return NextResponse.next();
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  // Never /api/backend: Next.js would cut uploads above 10 MB (ADR 0001).
  matcher: "/admin/:path*",
};
