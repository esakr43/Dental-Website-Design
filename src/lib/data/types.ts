/**
 * Content shapes used by the pages, resolved for one locale. src/lib/data/index.ts builds them
 * from the Payload collections and globals the doctor edits in the dashboard.
 */

import type { Locale } from "@/i18n/config";

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export type OpeningHours =
  { day: DayOfWeek; closed: true } | { day: DayOfWeek; closed: false; opens: string; closes: string }; // "HH:mm", 24h

export type SocialKind = "instagram" | "facebook" | "youtube" | "tiktok" | "linkedin";

export type ClinicSettings = {
  clinicName: string;
  doctorName: string;
  doctorTitle: string;
  phones: { primary: string; secondary?: string };
  whatsapp: string;
  emails: string[];
  address: string;
  area: string;
  mapUrl: string;
  /** Pin for the embedded map; null hides the map. */
  location: { lat: number; lng: number } | null;
  hours: OpeningHours[];
  socials: { kind: SocialKind; label: string; url: string }[];
  /** Entered by the doctor in the dashboard; hidden while null. */
  googleReviews: { rating: number; count: number; url: string } | null;
  doctorPhoto: ImageAsset;
  /** Prefilled WhatsApp texts; {service} is replaced with the service name. */
  whatsappMessages: { general: string; price: string };
  /** Default search description; the interface dictionary supplies one when empty. */
  siteDescription?: string;
  /** Which booking channels the doctor has switched on in Settings. */
  booking: { whatsapp: boolean; call: boolean; form: boolean };
  /** "single": the whole site on one page; "pages": Home, Services, About, FAQ and Contact pages. */
  layout: SiteLayout;
  locale: Locale;
};

export type SiteLayout = "single" | "pages";

export type CategoryIcon = "orthodontics" | "cosmetic" | "general" | "implants" | "prosthetics" | "kids";

export type ServiceSummary = {
  slug: string;
  categorySlug: string;
  name: string;
  summary: string;
  /** Shown in the "learn more" panel; null until the doctor writes the service page text. */
  details: ServiceDetails | null;
};

export type ServiceDetails = {
  intro: string[];
  suitableFor: string[];
  steps: { title: string; body: string }[];
  facts: { label: string; value: string }[];
  faqs: Faq[];
  image: ImageAsset | null;
};

export type ServiceCategory = {
  slug: string;
  name: string;
  description: string;
  icon: CategoryIcon;
  isPrimary: boolean;
  services: ServiceSummary[];
};

export type Faq = { question: string; answer: string };

/** Before/after case, published only with the patient's consent. */
export type CaseStudy = {
  id: string;
  title: string;
  serviceName: string;
  before: ImageAsset | null;
  after: ImageAsset | null;
};

export type Testimonial = {
  id: string;
  name: string;
  quote: string;
  rating?: number;
  serviceName?: string;
  videoUrl?: string;
};

export type SectionHeading = { eyebrow: string; title: string; subtitle?: string };

export type HomeContent = {
  hero: {
    eyebrow: string;
    /** Two visual lines of the main heading. */
    title: [string, string];
    subtitle: string;
    badge: string;
    /** Text stages revealed while the tooth whitens on scroll. */
    story: { label: string; title: string; body: string }[];
    /** Short service labels that float around the tooth. */
    chips: string[];
    scrollHint: string;
  };
  trust: { value: string; label: string }[];
  orthodontics: SectionHeading & { helperTitle: string; helperBody: string };
  services: SectionHeading;
  why: SectionHeading & {
    items: { icon: "sterile" | "laser" | "experience" | "personal"; title: string; body: string }[];
  };
  cases: SectionHeading;
  about: SectionHeading & { body: string[]; credentials: string[] };
  testimonials: SectionHeading;
  faq: SectionHeading;
  visit: SectionHeading;
  cta: { title: string; body: string };
};

export type PrivacyPolicy = { title: string; content: unknown; retentionMonths: number };
