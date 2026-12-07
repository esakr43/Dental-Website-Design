import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getClinicSettings, getHomeContent, getServiceCategories } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";
import { routes } from "@/lib/routes";
import { OrthodonticsSection } from "@/components/home/orthodontics-section";
import { ServicesSection } from "@/components/home/services-section";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/ui/cta-band";

export const generateMetadata = () => pageMetadata("services");

/** Services page (pages layout): the orthodontics specialty, then every other category. */
export default async function ServicesPage() {
  const locale = await getLocale();
  const [dict, settings, content, categories] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getHomeContent(locale),
    getServiceCategories(locale),
  ]);
  if (settings.layout !== "pages") redirect(`${routes.home(locale)}#services`);

  const primary = categories.find((category) => category.isPrimary);
  const others = categories.filter((category) => !category.isPrimary);
  return (
    <>
      <PageHeader eyebrow={settings.clinicName} title={dict.pages.services.title} intro={dict.pages.services.intro} />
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
      <CtaBand title={content.cta.title} body={content.cta.body} settings={settings} dict={dict} />
    </>
  );
}
