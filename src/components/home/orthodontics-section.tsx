import { Lightbulb } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { primaryBooking, sectionIds } from "@/lib/booking";
import type { ClinicSettings, HomeContent, ServiceCategory } from "@/lib/data/types";
import { ButtonLink } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";
import { ServiceLearnMore } from "./service-details";

export const learnMoreClasses =
  "group relative inline-flex items-center gap-1.5 font-semibold text-brand-700 transition-colors hover:text-gold-700 after:absolute after:-inset-1 after:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500";

export function OrthodonticsSection({
  content,
  category,
  settings,
  dict,
}: {
  content: HomeContent["orthodontics"];
  category: ServiceCategory;
  settings: ClinicSettings;
  dict: Dictionary;
}) {
  const book = primaryBooking(settings, dict);
  return (
    <Section id={sectionIds.services} tone="tint" labelledBy="orthodontics-title" className="pt-24 md:pt-28">
      <SectionHeading
        id="orthodontics-title"
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
      />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {category.services.map((service, index) => (
          <li
            key={service.slug}
            {...reveal(index)}
            className="group relative flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[var(--shadow-soft)]"
          >
            <span
              aria-hidden
              className="mb-6 flex size-11 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700 ring-1 ring-brand-100"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="text-lg font-bold text-ink">{service.name}</h3>
            <p className="mt-2 mb-6 flex-1 leading-relaxed text-muted">{service.summary}</p>
            <ServiceLearnMore
              service={service}
              settings={settings}
              dict={dict}
              className={`${learnMoreClasses} self-start`}
            />
          </li>
        ))}
      </ol>
      <div
        {...reveal(1)}
        className="mt-8 flex flex-col gap-5 rounded-[var(--radius-card)] border border-s-4 border-line border-s-gold-500 bg-white p-6 md:flex-row md:items-center md:justify-between"
      >
        <div className="flex gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-200/60 text-gold-700">
            <Lightbulb aria-hidden className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <p className="font-bold text-ink">{content.helperTitle}</p>
            <p className="mt-1 text-muted">{content.helperBody}</p>
          </div>
        </div>
        {book ? <ButtonLink href={book.href}>{book.label}</ButtonLink> : null}
      </div>
    </Section>
  );
}
