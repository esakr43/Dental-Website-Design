/**
 * Content shapes used by the pages. They mirror the Payload collections and globals planned
 * for Phase 1, so swapping the mock source for Payload only touches src/lib/data/index.ts.
 * Every string here is already resolved for one locale.
 */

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
  hours: OpeningHours[];
  socials: { kind: SocialKind; label: string; url: string }[];
  /** Entered by the doctor in the dashboard; hidden while null. */
  googleReviews: { rating: number; count: number; url: string } | null;
  doctorPhoto: ImageAsset;
};

export type CategoryIcon = "orthodontics" | "cosmetic" | "general" | "implants" | "prosthetics" | "kids";

export type ServiceSummary = {
  slug: string;
  categorySlug: string;
  name: string;
  summary: string;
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

export type ServiceDetail = ServiceSummary & {
  categoryName: string;
  intro: string[];
  suitableFor: string[];
  steps: { title: string; body: string }[];
  facts: { label: string; value: string }[];
  faqs: Faq[];
  related: ServiceSummary[];
  cases: CaseStudy[];
  image: ImageAsset | null;
};

/** Before/after case. Images stay null until real photos (with patient consent) are uploaded. */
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
  serviceName?: string;
  /** Design-phase stand-in; never shipped as a real review. */
  isPlaceholder?: boolean;
};

export type SectionHeading = { eyebrow: string; title: string; subtitle?: string };

export type HomeContent = {
  hero: {
    eyebrow: string;
    /** Full title for screen readers and metadata. */
    title: string;
    /** Visual title: titleStart + one rotating word, then titleEnd on the next line. */
    titleStart: string;
    rotatingWords: string[];
    titleEnd: string;
    subtitle: string;
    badge: string;
    /** Cross-fading hero photos; the first one is the initial frame. */
    images: ImageAsset[];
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
