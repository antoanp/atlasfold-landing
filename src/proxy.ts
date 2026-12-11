import { type NextRequest, NextResponse } from "next/server";

const SUPPORTED_LOCALES = ["bg", "en"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];
const DEFAULT_LOCALE: Locale = "bg";

function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/**
 * Every URL without /bg or /en gets a permanent redirect to /bg plus the same
 * path. No language detection: crawlers send no Accept-Language header, so one
 * fixed answer keeps Google on the Bulgarian pages.
 * URL Visited: /bg or /en -> Pass through.
 * URL Visited: /BG/... -> 301 to /bg/...
 * URL Visited: / -> 301 to /bg
 * URL Visited: /uslugi/seo-uslugi-sofia -> 301 to /bg/uslugi/seo-uslugi-sofia
 * URL Visited: /fr/... (unsupported two-letter prefix) -> 301 to /bg/...
 */
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const segments = pathname.split("/").filter(Boolean);

  const first = segments[0];
  const firstLower = first?.toLowerCase();

  if (firstLower && isSupportedLocale(firstLower)) {
    if (first !== firstLower) {
      const url = request.nextUrl.clone();
      url.pathname = `/${firstLower}${segments.length > 1 ? "/" + segments.slice(1).join("/") : ""}`;
      return NextResponse.redirect(url, 301);
    }
    return NextResponse.next();
  }

  const rest =
    firstLower && /^[a-z]{2}$/.test(firstLower) ? segments.slice(1) : segments;
  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${rest.length ? `/${rest.join("/")}` : ""}`;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
