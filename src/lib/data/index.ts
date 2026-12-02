/**
 * Content access for the public site, read from Payload (the doctor's dashboard).
 *
 * Every getter is a cached function tagged with the content it reads. Saving in the dashboard
 * expires those tags (src/payload/hooks/revalidate.ts), so pages rebuild on their next visit and
 * stay static in between. Only published, visible entries are returned.
 */
import config from "@payload-config";
import { cacheLife, cacheTag } from "next/cache";
import { getPayload, type Where } from "payload";
import type { Locale } from "@/i18n/config";
import { parseLocation } from "@/lib/geo";
import type {
  Case as CaseDoc,
  Category as CategoryDoc,
  Faq as FaqDoc,
  Media,
  Service as ServiceDoc,
  Testimonial as TestimonialDoc,
} from "@/payload-types";
import { contentTags } from "@/payload/hooks/revalidate";
import { featuredCases as placeholderCases, featuredTestimonials as placeholderTestimonials } from "./placeholders";
import type {
  CaseStudy,
  ClinicSettings,
  DayOfWeek,
  Faq,
  HomeContent,
  ImageAsset,
  OpeningHours,
  ServiceCategory,
  ServiceDetail,
  ServiceSummary,
  Testimonial,
} from "./types";

export type * from "./types";

const payload = () => getPayload({ config });

/** Published and not hidden. `hidden` may be missing on older rows, so both are accepted. */
const visible: Where = {
  and: [{ _status: { equals: "published" } }, { or: [{ hidden: { equals: false } }, { hidden: { exists: false } }] }],
};

const where = (...conditions: Where[]): Where => ({ and: [visible, ...conditions] });

const splitParagraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

function toImage(media: number | Media | null | undefined): ImageAsset | null {
  if (!media || typeof media === "number" || !media.url || !media.width || !media.height) return null;
  return { src: media.url, width: media.width, height: media.height, alt: media.alt ?? "" };
}

const relationId = (value: number | { id: number } | null | undefined) =>
  typeof value === "object" && value ? value.id : (value ?? null);

function toSummary(service: ServiceDoc, categorySlug: string): ServiceSummary {
  return { slug: service.slug, categorySlug, name: service.name, summary: service.summary };
}

// ---------------------------------------------------------------- settings and pages

export async function getClinicSettings(locale: Locale): Promise<ClinicSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.settings, contentTags.doctor);

  const p = await payload();
  const [s, doctor] = await Promise.all([
    p.findGlobal({ slug: "settings", locale, depth: 0 }),
    p.findGlobal({ slug: "doctor", locale, depth: 1 }),
  ]);

  const hours: OpeningHours[] = (s.hours ?? []).map((row) => {
    const day = Number(row.day) as DayOfWeek;
    return row.closed || !row.opens || !row.closes
      ? { day, closed: true }
      : { day, closed: false, opens: row.opens, closes: row.closes };
  });
  const rating = s.googleReviews?.rating;

  return {
    clinicName: s.clinicName,
    doctorName: doctor.name,
    doctorTitle: doctor.title,
    phones: { primary: s.phonePrimary, secondary: s.phoneSecondary ?? undefined },
    whatsapp: s.whatsapp,
    emails: (s.emails ?? []).map((e) => e.email),
    address: s.address,
    area: s.area,
    mapUrl: s.mapUrl,
    location: parseLocation(s.mapLocation),
    hours,
    socials: (s.socials ?? []).map(({ kind, url }) => ({ kind, url, label: socialLabels[kind] })),
    googleReviews: rating
      ? { rating, count: s.googleReviews?.count ?? 0, url: s.googleReviews?.url ?? s.mapUrl }
      : null,
    doctorPhoto: toImage(doctor.photo) ?? fallbackDoctorPhoto(doctor.name),
    whatsappMessages: { general: s.whatsappMessages.general, price: s.whatsappMessages.price },
    siteDescription: s.seo?.description ?? undefined,
  };
}

const socialLabels = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
} as const;

function fallbackDoctorPhoto(name: string): ImageAsset {
  return { src: "/images/dr-wael-ibrahim.jpg", width: 1000, height: 1260, alt: name };
}

export async function getHomeContent(locale: Locale): Promise<HomeContent> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.home, contentTags.doctor);

  const p = await payload();
  const [h, doctor] = await Promise.all([
    p.findGlobal({ slug: "home", locale, depth: 0 }),
    p.findGlobal({ slug: "doctor", locale, depth: 0 }),
  ]);

  const heading = (g: { eyebrow: string; title: string; subtitle?: string | null }) => ({
    eyebrow: g.eyebrow,
    title: g.title,
    subtitle: g.subtitle ?? undefined,
  });

  return {
    hero: {
      eyebrow: h.hero.eyebrow,
      title: [h.hero.titleLine1, h.hero.titleLine2],
      subtitle: h.hero.subtitle,
      badge: h.hero.badge,
      story: (h.hero.story ?? []).map(({ label, title, body }) => ({ label, title, body })),
      chips: (h.hero.chips ?? []).map((c) => c.text),
      scrollHint: h.hero.scrollHint,
    },
    trust: (h.trust ?? []).map(({ value, label }) => ({ value, label })),
    orthodontics: {
      ...heading(h.orthodontics),
      helperTitle: h.orthodontics.helperTitle,
      helperBody: h.orthodontics.helperBody,
    },
    services: heading(h.services),
    why: {
      ...heading(h.why),
      items: (h.why.items ?? []).map(({ icon, title, body }) => ({ icon, title, body })),
    },
    cases: heading(h.cases),
    about: {
      eyebrow: h.about.eyebrow,
      title: doctor.name,
      subtitle: doctor.title,
      body: splitParagraphs(doctor.bio),
      credentials: (doctor.credentials ?? []).map((c) => c.text),
    },
    testimonials: heading(h.testimonials),
    faq: heading(h.faq),
    visit: heading(h.visit),
    cta: { title: h.cta.title, body: h.cta.body },
  };
}

// ---------------------------------------------------------------- services

async function loadCatalogue(locale: Locale) {
  const p = await payload();
  const [categories, services] = await Promise.all([
    p.find({ collection: "categories", locale, depth: 0, limit: 100, sort: "_order", pagination: false }),
    p.find({
      collection: "services",
      locale,
      depth: 0,
      limit: 500,
      sort: "_order",
      pagination: false,
      where: visible,
    }),
  ]);
  const slugById = new Map(categories.docs.map((c) => [c.id, c.slug]));
  return { categories: categories.docs, services: services.docs, slugById };
}

export async function getServiceCategories(locale: Locale): Promise<ServiceCategory[]> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.catalogue);

  const { categories, services, slugById } = await loadCatalogue(locale);
  return categories.map((category: CategoryDoc) => ({
    slug: category.slug,
    name: category.name,
    description: category.description ?? "",
    icon: category.icon,
    isPrimary: Boolean(category.isPrimary),
    services: services
      .filter((service) => relationId(service.category) === category.id)
      .map((service) => toSummary(service, slugById.get(category.id) ?? category.slug)),
  }));
}

export async function getServiceParams(): Promise<{ category: string; service: string }[]> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.catalogue);

  const { services, slugById } = await loadCatalogue("ar");
  return services.flatMap((service) => {
    const category = slugById.get(relationId(service.category) ?? -1);
    return category ? [{ category, service: service.slug }] : [];
  });
}

export async function getService(
  locale: Locale,
  categorySlug: string,
  serviceSlug: string,
): Promise<ServiceDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.catalogue, contentTags.faqs, contentTags.cases);

  const p = await payload();
  const found = await p.find({
    collection: "services",
    locale,
    depth: 1,
    limit: 1,
    where: where({ slug: { equals: serviceSlug } }),
  });
  const service = found.docs[0];
  const category = service && typeof service.category === "object" ? service.category : null;
  if (!service || !category || category.slug !== categorySlug) return null;

  const [faqs, cases, siblings] = await Promise.all([
    p.find({
      collection: "faqs",
      locale,
      depth: 0,
      sort: "_order",
      pagination: false,
      where: where({ service: { equals: service.id } }),
    }),
    p.find({
      collection: "cases",
      locale,
      depth: 1,
      sort: "_order",
      pagination: false,
      where: where({ service: { equals: service.id } }),
    }),
    p.find({
      collection: "services",
      locale,
      depth: 0,
      sort: "_order",
      pagination: false,
      where: where({ category: { equals: category.id } }, { id: { not_equals: service.id } }),
    }),
  ]);

  return {
    ...toSummary(service, category.slug),
    categoryName: category.name,
    intro: splitParagraphs(service.intro),
    suitableFor: (service.suitableFor ?? []).map((item) => item.text),
    steps: (service.steps ?? []).map(({ title, body }) => ({ title, body })),
    facts: (service.facts ?? []).map(({ label, value }) => ({ label, value })),
    faqs: faqs.docs.map(toFaq),
    related: siblings.docs.map((s) => toSummary(s, category.slug)),
    cases: cases.docs.map((c) => toCase(c, service.name)),
    image: toImage(service.image),
    seo: { title: service.seo?.title ?? undefined, description: service.seo?.description ?? undefined },
  };
}

// ---------------------------------------------------------------- cases, reviews, FAQs

function toFaq(faq: FaqDoc): Faq {
  return { question: faq.question, answer: faq.answer };
}

function toCase(doc: CaseDoc, serviceName?: string): CaseStudy {
  const service = typeof doc.service === "object" ? doc.service : null;
  return {
    id: String(doc.id),
    title: doc.title,
    serviceName: serviceName ?? service?.name ?? "",
    before: toImage(doc.before),
    after: toImage(doc.after),
  };
}

function toTestimonial(doc: TestimonialDoc): Testimonial {
  const service = typeof doc.service === "object" ? doc.service : null;
  return { id: String(doc.id), name: doc.name, quote: doc.quote, serviceName: service?.name };
}

/** Real cases chosen for the homepage; clearly marked placeholders until the first one exists. */
export async function getFeaturedCases(locale: Locale): Promise<CaseStudy[]> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.cases, contentTags.catalogue);

  const p = await payload();
  const { docs } = await p.find({
    collection: "cases",
    locale,
    depth: 1,
    limit: 6,
    sort: "_order",
    where: where({ showOnHome: { equals: true } }),
  });
  return docs.length > 0 ? docs.map((doc) => toCase(doc)) : placeholderCases[locale];
}

export async function getFeaturedTestimonials(locale: Locale): Promise<Testimonial[]> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.testimonials, contentTags.catalogue);

  const p = await payload();
  const { docs } = await p.find({
    collection: "testimonials",
    locale,
    depth: 1,
    limit: 6,
    sort: "_order",
    where: where({ showOnHome: { equals: true } }),
  });
  return docs.length > 0 ? docs.map(toTestimonial) : placeholderTestimonials[locale];
}

export async function getHomeFaqs(locale: Locale): Promise<Faq[]> {
  "use cache";
  cacheLife("max");
  cacheTag(contentTags.faqs);

  const p = await payload();
  const { docs } = await p.find({
    collection: "faqs",
    locale,
    depth: 0,
    limit: 8,
    sort: "_order",
    where: where({ showOnHome: { equals: true } }),
  });
  return docs.map(toFaq);
}
