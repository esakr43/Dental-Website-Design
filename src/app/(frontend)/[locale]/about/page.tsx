import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getClinicSettings, getHomeContent } from "@/lib/data";
import { pageMetadata } from "@/lib/page-metadata";
import { routes } from "@/lib/routes";
import { AboutSection } from "@/components/home/about-section";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/ui/cta-band";

export const generateMetadata = () => pageMetadata("about");

/** About the doctor page (pages layout). */
export default async function AboutPage() {
  const locale = await getLocale();
  const [dict, settings, content] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getHomeContent(locale),
  ]);
  if (settings.layout !== "pages") redirect(`${routes.home(locale)}#doctor`);

  return (
    <>
      <PageHeader eyebrow={settings.doctorName} title={dict.pages.about.title} intro={dict.pages.about.intro} />
      <AboutSection content={content.about} settings={settings} />
      <CtaBand title={content.cta.title} body={content.cta.body} settings={settings} dict={dict} />
    </>
  );
}
