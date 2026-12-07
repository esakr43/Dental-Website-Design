import { ArrowRight, MapPin, MessageCircleQuestion, Sparkles, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { Locale } from "@/i18n/config";
import { routes, type PageKey } from "@/lib/routes";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

const icons: Record<PageKey, LucideIcon> = {
  services: Sparkles,
  about: UserRound,
  faq: MessageCircleQuestion,
  contact: MapPin,
};

/** Home page of the pages layout: one card per page. */
export function ExploreSection({ locale, dict, showFaq }: { locale: Locale; dict: Dictionary; showFaq: boolean }) {
  const keys: PageKey[] = showFaq ? ["services", "about", "faq", "contact"] : ["services", "about", "contact"];
  return (
    <Section tone="tint" labelledBy="explore-title" className="pt-24 md:pt-28">
      <SectionHeading id="explore-title" eyebrow={dict.pages.explore.eyebrow} title={dict.pages.explore.title} />
      <ul className={`grid gap-5 sm:grid-cols-2 ${keys.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {keys.map((key, index) => {
          const Icon = icons[key];
          return (
            <li key={key} {...reveal(index)}>
              <Link
                href={routes[key](locale)}
                className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[var(--shadow-soft)]"
              >
                <span className="mb-6 flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-gold-300/60">
                  <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                </span>
                <span className="text-lg font-bold text-ink">{dict.pages[key].title}</span>
                <span className="mt-2 mb-6 flex-1 leading-relaxed text-muted">{dict.pages[key].intro}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-brand-700 transition-colors group-hover:text-gold-700">
                  {dict.pages.explore.open}
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
