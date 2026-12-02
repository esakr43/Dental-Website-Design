import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { localeDirection, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { telHref, whatsappHref } from "@/lib/contact";
import { getClinicSettings, getServiceCategories } from "@/lib/data";
import { routes } from "@/lib/routes";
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
  const [dict, settings, categories] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getServiceCategories(locale),
  ]);
  const generalWhatsapp = whatsappHref(settings.whatsapp, settings.whatsappMessages.general);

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
        <SiteHeader locale={locale} dict={dict} settings={settings} categories={categories} />
        <main id="main">{children}</main>
        <SiteFooter
          locale={locale}
          dict={dict}
          settings={settings}
          categories={categories}
          tagline={settings.doctorTitle}
        />
        <Script src="/motion.js" strategy="afterInteractive" />
        <MotionRuntime />
        <FloatingWhatsApp href={generalWhatsapp} label={dict.actions.chatOnWhatsapp} />
        <MobileActionBar
          callHref={telHref(settings.phones.primary)}
          whatsappHref={generalWhatsapp}
          bookHref={routes.book(locale)}
          labels={{ call: dict.actions.call, whatsapp: dict.actions.whatsapp, book: dict.actions.book }}
        />
      </body>
    </html>
  );
}
