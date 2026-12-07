import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getClinicSettings, getHomeContent, getPrivacyPolicy, getServiceCategories } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";
import { routes } from "@/lib/routes";
import { BookingSection } from "@/components/home/booking-section";
import { VisitSection } from "@/components/home/visit-section";
import { PageHeader } from "@/components/layout/page-header";

export const generateMetadata = () => pageMetadata("contact");

/** Contact page (pages layout): the booking form when it is switched on, then address, map and hours. */
export default async function ContactPage() {
  const locale = await getLocale();
  const [dict, settings, content, categories, privacy] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getHomeContent(locale),
    getServiceCategories(locale),
    getPrivacyPolicy(locale),
  ]);
  if (settings.layout !== "pages") redirect(`${routes.home(locale)}#visit`);

  return (
    <>
      <PageHeader eyebrow={settings.clinicName} title={dict.pages.contact.title} intro={dict.pages.contact.intro} />
      <BookingSection locale={locale} settings={settings} categories={categories} privacy={privacy} dict={dict} />
      <VisitSection locale={locale} content={content.visit} settings={settings} dict={dict} />
    </>
  );
}
