import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { verifySessionToken } from "@/lib/auth/token";

/**
 * Runs before matching routes render. Redirects unauthenticated visitors away from
 * private pages and signed-in users away from login/signup. Private API routes
 * answer 401 themselves via `getSession()`.
 */
const PROTECTED_PREFIXES = ["/dashboard", "/expenses", "/budgets", "/reports"];
const AUTH_PAGES = ["/login", "/signup"];

const matches = (pathname: string, prefixes: string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session && matches(pathname, PROTECTED_PREFIXES)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  if (session && matches(pathname, AUTH_PAGES)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/expenses/:path*", "/budgets/:path*", "/reports/:path*", "/login", "/signup"] };
