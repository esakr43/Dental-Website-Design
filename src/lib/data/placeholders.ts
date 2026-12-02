import type { Locale } from "@/i18n/config";
import type { CaseStudy, Testimonial } from "./types";

/**
 * Shown on the homepage only while the dashboard has no published before/after cases or
 * reviews. The UI labels them as placeholders, so nothing fabricated passes as real content.
 */
export const featuredCases: Record<Locale, CaseStudy[]> = {
  ar: [
    { id: "case-1", title: "تصحيح تزاحم الأسنان", serviceName: "التقويم المعدني", before: null, after: null },
    { id: "case-2", title: "ابتسامة أكثر إشراقًا", serviceName: "ابتسامة هوليود", before: null, after: null },
    { id: "case-3", title: "تفتيح لون الأسنان", serviceName: "التبييض بالليزر", before: null, after: null },
  ],
  en: [
    { id: "case-1", title: "Correcting crowded teeth", serviceName: "Metal braces", before: null, after: null },
    { id: "case-2", title: "A brighter smile", serviceName: "Hollywood smile", before: null, after: null },
    { id: "case-3", title: "Whiter teeth", serviceName: "Laser whitening", before: null, after: null },
  ],
};

// Design-phase stand-ins, clearly marked. Real reviews come from the dashboard.
export const featuredTestimonials: Record<Locale, Testimonial[]> = {
  ar: [1, 2, 3].map((n) => ({
    id: `placeholder-${n}`,
    name: "اسم المريض",
    quote: "هنا يظهر رأي حقيقي من أحد المرضى، بعد موافقته على نشره.",
    isPlaceholder: true,
  })),
  en: [1, 2, 3].map((n) => ({
    id: `placeholder-${n}`,
    name: "Patient name",
    quote: "A real review from one of our patients will appear here, once they agree to share it.",
    isPlaceholder: true,
  })),
};
