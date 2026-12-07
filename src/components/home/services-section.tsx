import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { primaryBooking } from "@/lib/booking";
import type { ClinicSettings, HomeContent, ServiceCategory } from "@/lib/data/types";
import { CategoryIcon } from "@/components/icons/category-icon";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";
import { ServiceLearnMore } from "./service-details";

/** The other categories as cards; each service opens its "learn more" panel when it has details. */
export function ServicesSection({
  content,
  categories,
  allCategories,
  settings,
  dict,
  helper,
}: {
  content: HomeContent["services"];
  /** Categories shown as cards (the orthodontics section already covers the primary one). */
  categories: ServiceCategory[];
  allCategories: ServiceCategory[];
  settings: ClinicSettings;
  dict: Dictionary;
  helper: { title: string; body: string };
}) {
  const book = primaryBooking(settings, dict);
  return (
    <Section labelledBy="services-title">
      <SectionHeading id="services-title" eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <li
            key={category.slug}
            id={`category-${category.slug}`}
            {...reveal(index)}
            className="flex scroll-mt-28 flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 transition-[box-shadow,border-color] duration-200 hover:border-brand-200 hover:shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <CategoryIcon name={category.icon} className="size-6" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-ink">{category.name}</h3>
                <p className="text-[0.92rem] text-muted">{category.description}</p>
              </div>
            </div>
            <ul className="mt-5 divide-y divide-line border-t border-line">
              {category.services.map((service) => (
                <li key={service.slug} className="flex items-center justify-between gap-3 py-3">
                  <span className="font-medium text-ink">{service.name}</span>
                  <ServiceLearnMore
                    service={service}
                    settings={settings}
                    dict={dict}
                    className="group inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 transition-colors hover:text-gold-700"
                  />
                </li>
              ))}
            </ul>
          </li>
        ))}
        <li {...reveal(categories.length)}>
          <div className="flex h-full min-h-48 flex-col justify-between gap-6 rounded-[var(--radius-card)] bg-brand-700 p-6 text-white">
            <span className="flex flex-wrap gap-2" aria-hidden>
              {allCategories.map((category) => (
                <span key={category.slug} className="flex size-9 items-center justify-center rounded-lg bg-white/12">
                  <CategoryIcon name={category.icon} className="size-[18px] text-brand-100" />
                </span>
              ))}
            </span>
            <div>
              <p className="text-xl font-bold">{helper.title}</p>
              <p className="mt-2 leading-relaxed text-brand-50">{helper.body}</p>
            </div>
            {book ? (
              <a
                href={book.href}
                {...(book.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center justify-between text-lg font-semibold"
              >
                {book.label}
                <span className="flex size-11 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  <ArrowRight aria-hidden className="size-5 rtl:-scale-x-100" />
                </span>
              </a>
            ) : null}
          </div>
        </li>
      </ul>
    </Section>
  );
}
