import { Clock, MapPin, Phone } from "lucide-react";
import { otherLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { primaryBooking } from "@/lib/booking";
import { formatPhone, telHref } from "@/lib/contact";
import type { ClinicSettings } from "@/lib/data/types";
import { formatDayRange, groupOpeningHours } from "@/lib/hours";
import { routes } from "@/lib/routes";
import { ButtonLink } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileNav, type MobileNavLink } from "./mobile-nav";
import { NavLink } from "./nav-link";

export function SiteHeader({
  locale,
  dict,
  settings,
  links,
}: {
  locale: Locale;
  dict: Dictionary;
  settings: ClinicSettings;
  /** Section anchors (single page) or page links (pages layout), already filtered to what is shown. */
  links: MobileNavLink[];
}) {
  const openRow = groupOpeningHours(settings.hours, locale).find((row) => row.time);
  const switchTo = otherLocale(locale);
  const book = primaryBooking(settings, dict);

  return (
    <header className="sticky top-0 z-40">
      {/* Utility bar: hours, area and phone at a glance (desktop only). */}
      <div className="hidden bg-brand-800 text-brand-50 md:block">
        <div className="container-page flex h-9 items-center justify-between text-[0.8rem]">
          <div className="flex items-center gap-6">
            {openRow ? (
              <span className="flex items-center gap-2">
                <Clock aria-hidden className="size-3.5 text-gold-300" />
                {formatDayRange(openRow.days, dict.days)}
                <span className="opacity-80">{openRow.time}</span>
              </span>
            ) : null}
            <span className="flex items-center gap-2">
              <MapPin aria-hidden className="size-3.5 text-gold-300" />
              {settings.area}
            </span>
          </div>
          {settings.booking.call ? (
            <a href={telHref(settings.phones.primary)} className="flex items-center gap-2 font-medium hover:text-white">
              <Phone aria-hidden className="size-3.5 text-gold-300" />
              <span dir="ltr">{formatPhone(settings.phones.primary)}</span>
            </a>
          ) : null}
        </div>
      </div>

      <div className="border-b border-line bg-ivory/92 backdrop-blur-md supports-[backdrop-filter]:bg-ivory/80">
        <div className="container-page flex h-18 items-center justify-between gap-4">
          <Logo href={routes.home(locale)} label={settings.clinicName} />

          <nav aria-label={dict.nav.home} className="hidden lg:block">
            <ul className="flex items-center gap-1 text-[0.95rem] font-medium">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink
                    href={link.href}
                    className="flex h-10 items-center rounded-full px-3 text-ink transition-colors hover:bg-brand-50 hover:text-brand-700 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher
              target={switchTo}
              label={dict.actions.switchLanguage}
              ariaLabel={dict.actions.switchLanguageLabel}
              className="hidden sm:inline-flex"
            />
            {book ? (
              <ButtonLink href={book.href} size="md" magnetic className="hidden sm:inline-flex">
                {dict.actions.book}
              </ButtonLink>
            ) : null}
            <MobileNav
              links={links}
              labels={{
                open: dict.actions.openMenu,
                close: dict.actions.closeMenu,
                book: dict.actions.book,
                switchLanguage: dict.actions.switchLanguage,
                switchLanguageLabel: dict.actions.switchLanguageLabel,
              }}
              bookHref={book?.href ?? null}
              switchTo={switchTo}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
