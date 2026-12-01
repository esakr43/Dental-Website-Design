import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/config";
import { negotiateLocale } from "@/i18n/negotiate";

/** Sends locale-less URLs to /ar/... or /en/... based on the browser language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1];
  if (isLocale(firstSegment)) return;

  const locale = negotiateLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, the future Payload admin/API, and any file with an extension.
  matcher: ["/((?!_next|api|admin|.*\\..*).*)"],
};
