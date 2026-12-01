import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { HomeContent, ServiceCategory } from "@/lib/data/types";
import { routes } from "@/lib/routes";
import { CategoryIcon } from "@/components/icons/category-icon";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function ServicesSection({
  locale,
  content,
  categories,
  allCategories,
  dict,
}: {
  locale: Locale;
  content: HomeContent["services"];
  /** Categories shown as cards (the orthodontics section already covers the primary one). */
  categories: ServiceCategory[];
  allCategories: ServiceCategory[];
  dict: Dictionary;
}) {
  return (
    <Section labelledBy="services-title">
      <SectionHeading id="services-title" eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <li
            key={category.slug}
            {...reveal(index)}
            className="relative flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 transition-[box-shadow,border-color] duration-200 hover:border-brand-200 hover:shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <CategoryIcon name={category.icon} className="size-6" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-ink">{category.name}</h3>
                <p className="text-[0.92rem] text-muted">{category.description}</p>
              </div>
            </div>
            <ul className="mt-5 mb-6 flex flex-1 flex-wrap content-start gap-2">
              {category.services.map((service) => (
                <li key={service.slug} className="rounded-full bg-surface px-3 py-1 text-sm text-ink ring-1 ring-line">
                  {service.name}
                </li>
              ))}
            </ul>
            <ArrowLink
              href={routes.category(locale, category.slug)}
              className="after:absolute after:inset-0 after:content-['']"
            >
              {dict.actions.learnMore}
            </ArrowLink>
          </li>
        ))}
        <li {...reveal(categories.length)}>
          <Link
            href={routes.services(locale)}
            className="group flex h-full min-h-48 flex-col justify-between rounded-[var(--radius-card)] bg-brand-700 p-6 text-white transition-colors hover:bg-brand-800"
          >
            <span className="flex gap-2" aria-hidden>
              {allCategories.map((category) => (
                <span key={category.slug} className="flex size-9 items-center justify-center rounded-lg bg-white/12">
                  <CategoryIcon name={category.icon} className="size-[18px] text-brand-100" />
                </span>
              ))}
            </span>
            <span className="flex items-center justify-between text-xl font-bold">
              {dict.actions.allServices}
              <span className="flex size-11 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                <ArrowRight aria-hidden className="size-5 rtl:-scale-x-100" />
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </Section>
  );
}
