import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/backend/")) {
    const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8000";
    const targetPath = pathname.replace("/api/backend", "");
    const rewritten = new URL(targetPath, backendUrl);
    rewritten.search = request.nextUrl.search;
    return NextResponse.rewrite(rewritten);
  }

  if (pathname.startsWith("/admin")) {
    const sessionToken = request.cookies.get("session")?.value;
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/backend/:path*"],
};
