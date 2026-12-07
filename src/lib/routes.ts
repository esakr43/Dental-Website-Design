import type { Locale } from "@/i18n/config";

/** The site is a single page per language; sections are reached by anchors (src/lib/booking.ts). */
export const routes = {
  home: (locale: Locale) => `/${locale}`,
};
