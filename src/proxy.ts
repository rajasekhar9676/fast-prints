import { isScheduledMaintenanceActive } from "@/lib/maintenance-schedule";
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
   * Storefront stays in Coming Soon mode until 12:00:00 AM IST (2027-01-01T00:00:00+05:30),
   * then unlocks automatically unless `MAINTENANCE_MODE=true` is explicitly set.
   */
  if (!isScheduledMaintenanceActive()) {
    if (request.nextUrl.pathname === "/maintenance") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      const res = NextResponse.redirect(url);
      res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
      return res;
    }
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
