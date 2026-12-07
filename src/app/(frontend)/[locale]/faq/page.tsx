import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getClinicSettings, getGeneralFaqs, getHomeContent } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";
import { routes } from "@/lib/routes";
import { FaqSection } from "@/components/home/faq-section";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/ui/cta-band";

export const generateMetadata = () => pageMetadata("faq");

/** FAQ page (pages layout): the general questions; service questions stay in each service panel. */
export default async function FaqPage() {
  const locale = await getLocale();
  const [dict, settings, content, faqs] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getHomeContent(locale),
    getGeneralFaqs(locale),
  ]);
  if (settings.layout !== "pages") redirect(`${routes.home(locale)}#faq`);

  return (
    <>
      <PageHeader eyebrow={settings.clinicName} title={dict.pages.faq.title} intro={dict.pages.faq.intro} />
      <FaqSection content={content.faq} faqs={faqs} settings={settings} dict={dict} />
      <CtaBand title={content.cta.title} body={content.cta.body} settings={settings} dict={dict} />
    </>
  );
}
