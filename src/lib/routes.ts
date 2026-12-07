import type { Locale } from "@/i18n/config";

/**
 * Page addresses. With the "single" layout (Settings > Site layout) only the home page is linked and
 * sections are reached by anchors; with "pages" the other four pages are linked too (src/lib/booking.ts).
 */
export const routes = {
  home: (locale: Locale) => `/${locale}`,
  services: (locale: Locale) => `/${locale}/services`,
  about: (locale: Locale) => `/${locale}/about`,
  faq: (locale: Locale) => `/${locale}/faq`,
  contact: (locale: Locale) => `/${locale}/contact`,
};

export type PageKey = "services" | "about" | "faq" | "contact";
