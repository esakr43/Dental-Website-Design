import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { sectionIds } from "@/lib/booking";
import { formatPhone, telHref } from "@/lib/contact";
import type { ClinicSettings, PrivacyPolicy, ServiceCategory } from "@/lib/data/types";
import { formatDayRange, groupOpeningHours } from "@/lib/hours";
import { routes } from "@/lib/routes";
import { BrandIcon, hasBrandIcon } from "@/components/icons/brand-icon";
import { Logo } from "./logo";
import type { MobileNavLink } from "./mobile-nav";
import { PrivacyDialog } from "./privacy-dialog";

async function getCurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter({
  locale,
  dict,
  settings,
  categories,
  tagline,
  links,
  privacy,
}: {
  locale: Locale;
  dict: Dictionary;
  settings: ClinicSettings;
  categories: ServiceCategory[];
  tagline: string;
  /** The same section anchors as the header. */
  links: MobileNavLink[];
  privacy: PrivacyPolicy;
}) {
  const hours = groupOpeningHours(settings.hours, locale);
  const quickLinks = links;
  const year = await getCurrentYear();

  return (
    <footer className="relative bg-ink text-white/80">
      <div aria-hidden className="h-1 bg-linear-to-r from-brand-600 via-gold-500 to-brand-600" />
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          <Logo href={routes.home(locale)} label={settings.clinicName} tone="light" />
          <p className="mt-5 max-w-xs leading-relaxed">{tagline}</p>
          <p className="mt-6 mb-3 text-sm font-semibold text-white">{dict.labels.followUs}</p>
          <ul className="flex gap-2">
            {settings.socials.map((social) =>
              hasBrandIcon(social.kind) ? (
                <li key={social.kind}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-full bg-white/8 text-white transition-colors hover:bg-brand-600"
                  >
                    <BrandIcon kind={social.kind} className="size-[18px]" />
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-semibold text-white">{dict.labels.ourServices}</h2>
          <ul className="space-y-2.5">
            {categories.map((category) => (
              <li key={category.slug}>
                <a
                  href={category.isPrimary ? `#${sectionIds.services}` : `#category-${category.slug}`}
                  className="transition-colors hover:text-gold-300"
                >
                  {category.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-semibold text-white">{dict.labels.quickLinks}</h2>
          <ul className="space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors hover:text-gold-300">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-semibold text-white">{dict.labels.contactUs}</h2>
          <ul className="space-y-4 text-[0.95rem]">
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-gold-300" />
              <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {settings.address}
              </a>
            </li>
            {settings.booking.call ? (
              <li className="flex gap-3">
                <Phone aria-hidden className="mt-0.5 size-[18px] shrink-0 text-gold-300" />
                <span className="flex flex-col gap-1">
                  <a href={telHref(settings.phones.primary)} dir="ltr" className="text-start hover:text-white">
                    {formatPhone(settings.phones.primary)}
                  </a>
                  {settings.phones.secondary ? (
                    <a href={telHref(settings.phones.secondary)} dir="ltr" className="text-start hover:text-white">
                      {formatPhone(settings.phones.secondary)}
                    </a>
                  ) : null}
                </span>
              </li>
            ) : null}
            <li className="flex gap-3">
              <Mail aria-hidden className="mt-0.5 size-[18px] shrink-0 text-gold-300" />
              <a href={`mailto:${settings.emails[0]}`} className="break-all hover:text-white">
                {settings.emails[0]}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock aria-hidden className="mt-0.5 size-[18px] shrink-0 text-gold-300" />
              <span className="flex flex-col gap-1">
                {hours.map((row) => (
                  <span key={row.days.join("-")}>
                    {formatDayRange(row.days, dict.days)}: <span>{row.time ?? dict.labels.closed}</span>
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 pb-24 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between md:pb-6">
          <p>
            © {year} {settings.clinicName}. {dict.labels.rights}
          </p>
          <PrivacyDialog
            policy={privacy}
            dict={dict}
            label={dict.labels.privacy}
            className="text-start hover:text-white"
          />
        </div>
      </div>
    </footer>
  );
}
