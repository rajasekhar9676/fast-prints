import { NextResponse, type NextRequest } from "next/server";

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
  /**
   * Site-wide maintenance switch evaluated per request.
   * Active until `MAINTENANCE_MODE=false` is explicitly set in environment variables.
   */
  if (process.env.MAINTENANCE_MODE === "false") {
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
  const response = NextResponse.rewrite(url);
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  return response;
}

export const config = {
  matcher: ["/", "/((?!_next/static|_next/image|favicon.ico|icon.png).*)"],
};
