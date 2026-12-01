import type { Locale } from "@/i18n/config";

/** Central list of public URLs so links stay consistent with the sitemap in the plan. */
export const routes = {
  home: (locale: Locale) => `/${locale}`,
  services: (locale: Locale) => `/${locale}/services`,
  category: (locale: Locale, category: string) => `/${locale}/services/${category}`,
  service: (locale: Locale, category: string, service: string) => `/${locale}/services/${category}/${service}`,
  about: (locale: Locale) => `/${locale}/about`,
  gallery: (locale: Locale) => `/${locale}/smile-gallery`,
  reviews: (locale: Locale) => `/${locale}/reviews`,
  faq: (locale: Locale) => `/${locale}/faq`,
  contact: (locale: Locale) => `/${locale}/contact`,
  book: (locale: Locale) => `/${locale}/book`,
  privacy: (locale: Locale) => `/${locale}/privacy`,
};
