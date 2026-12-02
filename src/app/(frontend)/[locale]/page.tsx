import { localeDirection } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { whatsappHref } from "@/lib/contact";
import {
  getClinicSettings,
  getFeaturedCases,
  getFeaturedTestimonials,
  getHomeContent,
  getHomeFaqs,
  getServiceCategories,
} from "@/lib/data";
import { routes } from "@/lib/routes";
import { AboutSection } from "@/components/home/about-section";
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

export default async function HomePage() {
  const locale = await getLocale();
  const [dict, settings, content, categories, cases, testimonials, faqs] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getHomeContent(locale),
    getServiceCategories(locale),
    getFeaturedCases(locale),
    getFeaturedTestimonials(locale),
    getHomeFaqs(locale),
  ]);

  const primary = categories.find((category) => category.isPrimary);
  const others = categories.filter((category) => !category.isPrimary);
  const generalWhatsapp = whatsappHref(settings.whatsapp, settings.whatsappMessages.general);

  return (
    <>
      <Hero
        content={content.hero}
        settings={settings}
        dict={dict}
        bookHref={routes.book(locale)}
        whatsappHref={generalWhatsapp}
      />
      <TrustBar items={content.trust} />
      {primary ? (
        <OrthodonticsSection locale={locale} content={content.orthodontics} category={primary} dict={dict} />
      ) : null}
      <ServicesSection
        locale={locale}
        content={content.services}
        categories={others}
        allCategories={categories}
        dict={dict}
      />
      <WhySection content={content.why} />
      <CasesSection
        content={content.cases}
        cases={cases}
        dict={dict}
        dir={localeDirection[locale]}
        galleryHref={routes.gallery(locale)}
      />
      <AboutSection content={content.about} settings={settings} dict={dict} aboutHref={routes.about(locale)} />
      <TestimonialsSection content={content.testimonials} testimonials={testimonials} settings={settings} dict={dict} />
      <FaqSection
        content={content.faq}
        faqs={faqs}
        dict={dict}
        faqHref={routes.faq(locale)}
        whatsappHref={generalWhatsapp}
      />
      <VisitSection locale={locale} content={content.visit} settings={settings} dict={dict} />
      <CtaBand
        title={content.cta.title}
        body={content.cta.body}
        bookHref={routes.book(locale)}
        bookLabel={dict.actions.bookVisit}
        whatsappHref={generalWhatsapp}
        whatsappLabel={dict.actions.chatOnWhatsapp}
      />
    </>
  );
}
