import { NextResponse, type NextRequest } from "next/server";
import { isTokenExpired } from "@/core/auth/jwt";
import { HOME_PATH, LOGIN_PATH, isPublicPath } from "@/core/auth/routes";
import { legacyRedirect } from "@/core/routing/legacyRoutes";

/**
 * Optimistic route protection (replaces Angular AuthGuard + LogedinAuthGuard).
 * It only checks that a non-expired token cookie exists. The backend still verifies every API call.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const renamed = legacyRedirect(pathname);
  if (renamed) {
    const url = request.nextUrl.clone();
    url.pathname = renamed;
    return NextResponse.redirect(url, 308);
  }

  const cookieName = `${process.env.SESSION_COOKIE_PREFIX ?? "THEIA-ADMIN"}-USER`;
  const token = request.cookies.get(cookieName)?.value;
  const signedIn = Boolean(token) && !isTokenExpired(token as string);

  if (isPublicPath(pathname)) {
    return signedIn ? NextResponse.redirect(new URL(HOME_PATH, request.url)) : NextResponse.next();
  }
  if (!signedIn) {
    const res = NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    if (token) res.cookies.delete(cookieName); // stale or expired cookie
    return res;
  }
  return NextResponse.next();
}

export const config = {
  // Skip API routes (they enforce auth themselves), Next internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
