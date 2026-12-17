import { NextResponse, type NextRequest } from "next/server";

/**
 * Site-wide maintenance switch.
 * Defaults to active (`true`) until `MAINTENANCE_MODE=false` is set in environment variables.
 */
const MAINTENANCE_ENABLED = process.env.MAINTENANCE_MODE !== "false";

const BYPASS_PREFIXES = [
  "/maintenance",
  "/admin",
  "/api",
  "/_next",
  "/images",
  "/uploads",
];

const BYPASS_EXACT = new Set([
  "/favicon.ico",
  "/icon.png",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
]);

export function proxy(request: NextRequest) {
  if (!MAINTENANCE_ENABLED) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (
    BYPASS_EXACT.has(pathname) ||
    pathname.startsWith("/google") ||
    BYPASS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  ) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = "/maintenance";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
