import type { Dictionary } from "@/i18n/dictionaries/ar";
import { telHref, whatsappHref } from "@/lib/contact";
import type { ClinicSettings } from "@/lib/data/types";
import { format } from "@/i18n/format";
import { routes } from "@/lib/routes";

/** Section anchors on the single page. */
export const sectionIds = {
  services: "services",
  doctor: "doctor",
  cases: "cases",
  reviews: "reviews",
  faq: "faq",
  visit: "visit",
  book: "book",
} as const;

export type SectionKey = keyof typeof sectionIds;

/**
 * Link to a section, wherever it lives in the doctor's chosen layout: an anchor on the single page,
 * or the page that holds it (cases and reviews stay on the home page).
 */
export function sectionHref(settings: ClinicSettings, key: SectionKey): string {
  if (settings.layout === "single") return `#${sectionIds[key]}`;
  const { locale } = settings;
  switch (key) {
    case "services":
      return routes.services(locale);
    case "doctor":
      return routes.about(locale);
    case "faq":
      return routes.faq(locale);
    case "visit":
      return routes.contact(locale);
    case "book":
      return `${routes.contact(locale)}#${sectionIds.book}`;
    default:
      return `${routes.home(locale)}#${sectionIds[key]}`;
  }
}

/** Link to a service category card (the primary one is the orthodontics section). */
export function categoryHref(settings: ClinicSettings, category: { slug: string; isPrimary: boolean }): string {
  if (category.isPrimary) return sectionHref(settings, "services");
  const anchor = `#category-${category.slug}`;
  return settings.layout === "single" ? anchor : `${routes.services(settings.locale)}${anchor}`;
}

export type BookingAction = { href: string; label: string; kind: "form" | "whatsapp" | "call" };

/**
 * The main "book" button follows what the doctor switched on in Settings:
 * the booking form first, then WhatsApp, then a phone call. Null when everything is off.
 */
export function primaryBooking(settings: ClinicSettings, dict: Dictionary): BookingAction | null {
  if (settings.booking.form)
    return { href: sectionHref(settings, "book"), label: dict.actions.bookVisit, kind: "form" };
  if (settings.booking.whatsapp)
    return {
      href: whatsappHref(settings.whatsapp, settings.whatsappMessages.general),
      label: dict.actions.bookVisit,
      kind: "whatsapp",
    };
  if (settings.booking.call)
    return { href: telHref(settings.phones.primary), label: dict.actions.bookVisit, kind: "call" };
  return null;
}

/** WhatsApp link with the general booking message, or null when WhatsApp is switched off. */
export function generalWhatsapp(settings: ClinicSettings): string | null {
  return settings.booking.whatsapp ? whatsappHref(settings.whatsapp, settings.whatsappMessages.general) : null;
}

/** WhatsApp link asking the price of a service, or null when WhatsApp is switched off. */
export function priceWhatsapp(settings: ClinicSettings, serviceName: string): string | null {
  return settings.booking.whatsapp
    ? whatsappHref(settings.whatsapp, format(settings.whatsappMessages.price, { service: serviceName }))
    : null;
}
