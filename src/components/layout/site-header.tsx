import { ChevronDown, Clock, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { otherLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { formatPhone, telHref } from "@/lib/contact";
import type { ClinicSettings, ServiceCategory } from "@/lib/data/types";
import { formatDayRange, groupOpeningHours } from "@/lib/hours";
import { routes } from "@/lib/routes";
import { CategoryIcon } from "@/components/icons/category-icon";
import { ButtonLink } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileNav, type MobileNavLink } from "./mobile-nav";

export function SiteHeader({
  locale,
  dict,
  settings,
  categories,
}: {
  locale: Locale;
  dict: Dictionary;
  settings: ClinicSettings;
  categories: ServiceCategory[];
}) {
  const openRow = groupOpeningHours(settings.hours, locale).find((row) => row.time);
  const links: MobileNavLink[] = [
    { href: routes.about(locale), label: dict.nav.about },
    { href: routes.gallery(locale), label: dict.nav.gallery },
    { href: routes.reviews(locale), label: dict.nav.reviews },
    { href: routes.faq(locale), label: dict.nav.faq },
    { href: routes.contact(locale), label: dict.nav.contact },
  ];
  const switchTo = otherLocale(locale);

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
          <a href={telHref(settings.phones.primary)} className="flex items-center gap-2 font-medium hover:text-white">
            <Phone aria-hidden className="size-3.5 text-gold-300" />
            <span dir="ltr">{formatPhone(settings.phones.primary)}</span>
          </a>
        </div>
      </div>

      <div className="border-b border-line bg-ivory/92 backdrop-blur-md supports-[backdrop-filter]:bg-ivory/80">
        <div className="container-page flex h-18 items-center justify-between gap-4">
          <Logo href={routes.home(locale)} label={settings.clinicName} />

          <nav aria-label={dict.nav.services} className="hidden lg:block">
            <ul className="flex items-center gap-1 text-[0.95rem] font-medium">
              <li className="group relative">
                <Link
                  href={routes.services(locale)}
                  className="flex h-10 items-center gap-1 rounded-full px-3 text-ink transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  {dict.nav.services}
                  <ChevronDown
                    aria-hidden
                    className="size-4 transition-transform group-focus-within:rotate-180 group-hover:rotate-180"
                  />
                </Link>
                <div className="invisible absolute start-0 top-full w-[34rem] pt-3 opacity-0 transition-[opacity,visibility] duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-white p-3 shadow-[var(--shadow-lift)]">
                    {categories.map((category) => (
                      <li key={category.slug}>
                        <Link
                          href={routes.category(locale, category.slug)}
                          className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-brand-50"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                            <CategoryIcon name={category.icon} className="size-[18px]" />
                          </span>
                          <span>
                            <span className="flex items-center gap-2 font-semibold text-ink">
                              {category.name}
                              {category.isPrimary ? (
                                <span className="rounded-full bg-gold-200/70 px-2 py-0.5 text-[0.68rem] font-semibold text-gold-700">
                                  {dict.labels.primaryService}
                                </span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 block text-[0.82rem] leading-snug text-muted">
                              {category.description}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex h-10 items-center rounded-full px-3 text-ink transition-colors hover:bg-brand-50 hover:text-brand-700"
                  >
                    {link.label}
                  </Link>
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
            <ButtonLink href={routes.book(locale)} size="md" magnetic className="hidden sm:inline-flex">
              {dict.actions.book}
            </ButtonLink>
            <MobileNav
              locale={locale}
              links={[{ href: routes.services(locale), label: dict.nav.services }, ...links]}
              categories={categories.map((c) => ({
                href: routes.category(locale, c.slug),
                label: c.name,
                icon: c.icon,
              }))}
              labels={{
                open: dict.actions.openMenu,
                close: dict.actions.closeMenu,
                book: dict.actions.book,
                services: dict.nav.services,
                switchLanguage: dict.actions.switchLanguage,
                switchLanguageLabel: dict.actions.switchLanguageLabel,
              }}
              bookHref={routes.book(locale)}
              switchTo={switchTo}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
