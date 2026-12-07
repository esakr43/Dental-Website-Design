import type { Dictionary } from "@/i18n/dictionaries/ar";
import { telHref, whatsappHref } from "@/lib/contact";
import type { ClinicSettings } from "@/lib/data/types";
import { format } from "@/i18n/format";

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

export type BookingAction = { href: string; label: string; kind: "form" | "whatsapp" | "call" };

/**
 * The main "book" button follows what the doctor switched on in Settings:
 * the booking form first, then WhatsApp, then a phone call. Null when everything is off.
 */
export function primaryBooking(settings: ClinicSettings, dict: Dictionary): BookingAction | null {
  if (settings.booking.form) return { href: `#${sectionIds.book}`, label: dict.actions.bookVisit, kind: "form" };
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
