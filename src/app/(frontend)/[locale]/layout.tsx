import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { localeDirection, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { generalWhatsapp, sectionHref } from "@/lib/booking";
import { telHref } from "@/lib/contact";
import { routes } from "@/lib/routes";
import {
  getCases,
  getClinicSettings,
  getGeneralFaqs,
  getPrivacyPolicy,
  getServiceCategories,
  getTestimonials,
} from "@/lib/data";
import { AnalyticsTracker } from "@/components/analytics/tracker";
import { FloatingWhatsApp, MobileActionBar } from "@/components/layout/contact-shortcuts";
import { Intro, introScript } from "@/components/layout/intro";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionRuntime } from "@/components/motion/motion-runtime";
import { amiri, cormorant, inter, plexArabic } from "../fonts";
import "../globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [dict, settings] = await Promise.all([getDictionary(), getClinicSettings(locale)]);
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.clinicName} | ${settings.doctorName}`,
      template: `%s | ${settings.clinicName}`,
    },
    description: settings.siteDescription || dict.meta.siteDescription,
    icons: { icon: "/brand/logo-mark.png" },
    alternates: {
      canonical: `/${locale}`,
      languages: { ar: "/ar", en: "/en", "x-default": "/ar" },
    },
    openGraph: {
      type: "website",
      siteName: settings.clinicName,
      locale: locale === "ar" ? "ar_EG" : "en_GB",
      images: [{ url: "/brand/logo-full.jpg", width: 714, height: 402, alt: settings.clinicName }],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0e7c86",
};

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const [dict, settings, categories, cases, testimonials, faqs, privacy] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getServiceCategories(locale),
    getCases(locale),
    getTestimonials(locale),
    getGeneralFaqs(locale),
    getPrivacyPolicy(locale),
  ]);
  const whatsapp = generalWhatsapp(settings);
  // Single page: section anchors, only for the sections the page shows. Pages: the five pages.
  const links = (
    settings.layout === "pages"
      ? [
          { href: routes.home(locale), label: dict.nav.home },
          { href: routes.services(locale), label: dict.nav.services },
          { href: routes.about(locale), label: dict.nav.about },
          faqs.length > 0 ? { href: routes.faq(locale), label: dict.nav.faq } : null,
          { href: routes.contact(locale), label: dict.nav.contact },
        ]
      : [
          { href: sectionHref(settings, "services"), label: dict.nav.services },
          { href: sectionHref(settings, "doctor"), label: dict.nav.about },
          cases.length > 0 ? { href: sectionHref(settings, "cases"), label: dict.nav.gallery } : null,
          testimonials.length > 0 ? { href: sectionHref(settings, "reviews"), label: dict.nav.reviews } : null,
          faqs.length > 0 ? { href: sectionHref(settings, "faq"), label: dict.nav.faq } : null,
          { href: sectionHref(settings, "visit"), label: dict.nav.contact },
        ]
  ).filter((link) => link !== null);

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={localeDirection[locale]}
      className={`${inter.variable} ${plexArabic.variable} ${cormorant.variable} ${amiri.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-dvh overflow-x-clip bg-white pb-16 font-sans text-ink antialiased md:pb-0">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-brand-700 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:px-4 focus:py-2"
        >
          {dict.actions.skipToContent}
        </a>
        <Intro />
        <SiteHeader locale={locale} dict={dict} settings={settings} links={links} />
        <main id="main">{children}</main>
        <SiteFooter
          locale={locale}
          dict={dict}
          settings={settings}
          categories={categories}
          tagline={settings.doctorTitle}
          links={links}
          privacy={privacy}
        />
        <Script src="/motion.js" strategy="afterInteractive" />
        <MotionRuntime />
        <AnalyticsTracker />
        {whatsapp ? <FloatingWhatsApp href={whatsapp} label={dict.actions.chatOnWhatsapp} /> : null}
        <MobileActionBar
          callHref={settings.booking.call ? telHref(settings.phones.primary) : null}
          whatsappHref={whatsapp}
          bookHref={settings.booking.form ? sectionHref(settings, "book") : null}
          labels={{ call: dict.actions.call, whatsapp: dict.actions.whatsapp, book: dict.actions.book }}
        />
      </body>
    </html>
  );
}
