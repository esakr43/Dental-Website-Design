import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/server";
import { routes, type PageKey } from "@/lib/routes";

/** Title, description and language alternates for one of the pages of the pages layout. */
export async function pageMetadata(key: PageKey): Promise<Metadata> {
  const locale = await getLocale();
  const dict = await getDictionary();
  return {
    title: dict.pages[key].title,
    description: dict.pages[key].intro,
    alternates: {
      canonical: routes[key](locale),
      languages: { ar: routes[key]("ar"), en: routes[key]("en"), "x-default": routes[key]("ar") },
    },
  };
}
