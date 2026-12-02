import { Clock, MapPin, Phone } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { formatPhone, telHref, whatsappHref } from "@/lib/contact";
import type { ClinicSettings, SectionHeading as Heading } from "@/lib/data/types";
import { formatDayRange, groupOpeningHours } from "@/lib/hours";
import { BrandIcon } from "@/components/icons/brand-icon";
import { ButtonLink } from "@/components/ui/button";
import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function VisitSection({
  locale,
  content,
  settings,
  dict,
}: {
  locale: Locale;
  content: Heading;
  settings: ClinicSettings;
  dict: Dictionary;
}) {
  const hours = groupOpeningHours(settings.hours, locale);
  return (
    <Section id="visit" labelledBy="visit-title">
      <SectionHeading id="visit-title" eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div {...reveal(0)} className="flex flex-col gap-6 rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line">
          <div className="flex gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <MapPin aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="font-semibold text-ink">{dict.labels.address}</h3>
              <p className="mt-1 leading-relaxed text-muted">{settings.address}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Clock aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <div className="flex-1">
              <h3 className="font-semibold text-ink">{dict.labels.hours}</h3>
              <dl className="mt-2 divide-y divide-line">
                {hours.map((row) => (
                  <div key={row.days.join("-")} className="flex justify-between gap-4 py-2">
                    <dt className="text-muted">{formatDayRange(row.days, dict.days)}</dt>
                    <dd className={row.time ? "font-medium text-ink" : "text-muted"}>
                      {row.time ?? dict.labels.closed}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="flex gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Phone aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="font-semibold text-ink">{dict.labels.phone}</h3>
              <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                <a
                  href={telHref(settings.phones.primary)}
                  dir="ltr"
                  className="font-medium text-brand-700 hover:underline"
                >
                  {formatPhone(settings.phones.primary)}
                </a>
                {settings.phones.secondary ? (
                  <a
                    href={telHref(settings.phones.secondary)}
                    dir="ltr"
                    className="font-medium text-brand-700 hover:underline"
                  >
                    {formatPhone(settings.phones.secondary)}
                  </a>
                ) : null}
              </p>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap gap-3 border-t border-line pt-6">
            <ButtonLink href={settings.mapUrl} icon={<MapPin aria-hidden className="size-[18px]" />}>
              {dict.actions.directions}
            </ButtonLink>
            <ButtonLink
              href={whatsappHref(settings.whatsapp, settings.whatsappMessages.general)}
              variant="whatsapp"
              icon={<BrandIcon kind="whatsapp" className="size-[18px]" />}
            >
              {dict.actions.whatsapp}
            </ButtonLink>
          </div>
        </div>

        <a
          href={settings.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block min-h-80"
          {...reveal(1, "zoom")}
        >
          <MediaPlaceholder kind="map" label={dict.labels.mapSoon} className="size-full min-h-80" />
        </a>
      </div>
    </Section>
  );
}
