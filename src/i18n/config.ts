export const locales = ["ar", "en"] as const;

export type Locale = (typeof locales)[number];

/** Arabic is the default until the clinic confirms otherwise (open item in the plan). */
export const defaultLocale: Locale = "ar";

export const localeDirection: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  en: "ltr",
};

/** BCP 47 tags used for Intl formatting. Arabic keeps Latin digits to match phone numbers and prices. */
export const intlLocale: Record<Locale, string> = {
  ar: "ar-EG-u-nu-latn",
  en: "en-US",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return value != null && (locales as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}
