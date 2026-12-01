/**
 * Content access for the public site. Phase 0 reads the mock files in ./mock;
 * Phase 1 replaces these bodies with Payload queries without changing their signatures.
 */
import type { Locale } from "@/i18n/config";
import { featuredCases, featuredTestimonials, home, homeFaqs } from "./mock/home";
import { serviceDetails } from "./mock/service-details";
import { categories, services, type CatalogueService } from "./mock/services";
import { settings } from "./mock/settings";
import type {
  CaseStudy,
  ClinicSettings,
  Faq,
  HomeContent,
  ServiceCategory,
  ServiceDetail,
  ServiceSummary,
  Testimonial,
} from "./types";

export type * from "./types";

function toSummary(service: CatalogueService, locale: Locale): ServiceSummary {
  return {
    slug: service.slug,
    categorySlug: service.categorySlug,
    name: service.name[locale],
    summary: service.summary[locale],
  };
}

export async function getClinicSettings(locale: Locale): Promise<ClinicSettings> {
  return settings[locale];
}

export async function getHomeContent(locale: Locale): Promise<HomeContent> {
  return home[locale];
}

export async function getServiceCategories(locale: Locale): Promise<ServiceCategory[]> {
  return categories.map((category) => ({
    slug: category.slug,
    name: category.name[locale],
    description: category.description[locale],
    icon: category.icon,
    isPrimary: category.isPrimary,
    services: services
      .filter((service) => service.categorySlug === category.slug)
      .map((service) => toSummary(service, locale)),
  }));
}

export async function getServiceParams(): Promise<{ category: string; service: string }[]> {
  return services.map((service) => ({ category: service.categorySlug, service: service.slug }));
}

export async function getService(
  locale: Locale,
  categorySlug: string,
  serviceSlug: string,
): Promise<ServiceDetail | null> {
  const service = services.find((s) => s.slug === serviceSlug && s.categorySlug === categorySlug);
  const category = categories.find((c) => c.slug === categorySlug);
  if (!service || !category) return null;

  const detail = serviceDetails[service.slug]?.[locale];
  const related = services
    .filter((s) => s.categorySlug === categorySlug && s.slug !== serviceSlug)
    .map((s) => toSummary(s, locale));
  const cases = featuredCases[locale].filter((c) => c.serviceName === service.name[locale]);

  return {
    ...toSummary(service, locale),
    categoryName: category.name[locale],
    intro: detail?.intro ?? [],
    suitableFor: detail?.suitableFor ?? [],
    steps: detail?.steps ?? [],
    facts: detail?.facts ?? [],
    faqs: detail?.faqs ?? [],
    related,
    cases,
    image: null,
  };
}

export async function getFeaturedCases(locale: Locale): Promise<CaseStudy[]> {
  return featuredCases[locale];
}

export async function getFeaturedTestimonials(locale: Locale): Promise<Testimonial[]> {
  return featuredTestimonials[locale];
}

export async function getHomeFaqs(locale: Locale): Promise<Faq[]> {
  return homeFaqs[locale];
}
