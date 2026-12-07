import { localeDirection } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import {
  getCases,
  getClinicSettings,
  getGeneralFaqs,
  getHomeContent,
  getPrivacyPolicy,
  getServiceCategories,
  getTestimonials,
} from "@/lib/data";
import { AboutSection } from "@/components/home/about-section";
import { BookingSection } from "@/components/home/booking-section";
import { CasesSection } from "@/components/home/cases-section";
import { FaqSection } from "@/components/home/faq-section";
import { Hero } from "@/components/home/hero";
import { OrthodonticsSection } from "@/components/home/orthodontics-section";
import { ServicesSection } from "@/components/home/services-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { TrustBar } from "@/components/home/trust-bar";
import { VisitSection } from "@/components/home/visit-section";
import { WhySection } from "@/components/home/why-section";
import { CtaBand } from "@/components/ui/cta-band";

/** The whole site on one page. Sections with no published content (cases, reviews) stay hidden. */
export default async function HomePage() {
  const locale = await getLocale();
  const [dict, settings, content, categories, cases, testimonials, faqs, privacy] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getHomeContent(locale),
    getServiceCategories(locale),
    getCases(locale),
    getTestimonials(locale),
    getGeneralFaqs(locale),
    getPrivacyPolicy(locale),
  ]);

  const primary = categories.find((category) => category.isPrimary);
  const others = categories.filter((category) => !category.isPrimary);

  return (
    <>
      <Hero content={content.hero} settings={settings} dict={dict} />
      <TrustBar items={content.trust} />
      {primary ? (
        <OrthodonticsSection content={content.orthodontics} category={primary} settings={settings} dict={dict} />
      ) : null}
      <ServicesSection
        content={content.services}
        categories={others}
        allCategories={categories}
        settings={settings}
        dict={dict}
        helper={{ title: dict.labels.servicesHelperTitle, body: dict.labels.servicesHelperBody }}
      />
      <AboutSection content={content.about} settings={settings} />
      <WhySection content={content.why} />
      <CasesSection content={content.cases} cases={cases} dict={dict} dir={localeDirection[locale]} />
      <TestimonialsSection content={content.testimonials} testimonials={testimonials} settings={settings} dict={dict} />
      <FaqSection content={content.faq} faqs={faqs} settings={settings} dict={dict} />
      <BookingSection locale={locale} settings={settings} categories={categories} privacy={privacy} dict={dict} />
      <VisitSection locale={locale} content={content.visit} settings={settings} dict={dict} />
      <CtaBand title={content.cta.title} body={content.cta.body} settings={settings} dict={dict} />
    </>
  );
}
