import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/site";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  // Update auth session cookies
  const response = await updateSession(request);

  const pathname = request.nextUrl.pathname;

  // Protected dashboard routes
  if (pathname.startsWith("/dashboard")) {
    // Demo mode has no accounts, so its pages stay open.
    if (!isDemoMode) {
      // Check auth cookie presence
      const hasAuthCookie = request.cookies.getAll().some(
        // Large sessions are split into "...-auth-token.0", ".1", so allow the suffix.
        (c) => c.name.startsWith("sb-") && /-auth-token(\.\d+)?$/.test(c.name)
      );

      if (!hasAuthCookie) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirectTo", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
