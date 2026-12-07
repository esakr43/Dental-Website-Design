import path from "node:path";
import { commitTransaction, createLocalReq, initTransaction, killTransaction, type Payload } from "payload";
import type { Setting } from "@/payload-types";
import { locales, type Locale } from "@/i18n/config";
import { ar as arDict } from "@/i18n/dictionaries/ar";
import { en as enDict } from "@/i18n/dictionaries/en";
import { home, homeFaqs } from "./content/home";
import { serviceDetails } from "./content/service-details";
import { categories, services } from "./content/services";
import { privacyRichText } from "./content/privacy";
import { doctorMessages, settings } from "./content/settings";

type Slot = NonNullable<NonNullable<Setting["hours"]>[number]["opens"]>;
type Day = NonNullable<Setting["hours"]>[number]["day"];

const siteDescription: Record<Locale, string> = {
  ar: arDict.meta.siteDescription,
  en: enDict.meta.siteDescription,
};

/** Runs outside a Next.js request, so the cache-revalidation hooks are skipped. */
const context = { disableRevalidate: true };

const paragraphs = (list: string[]) => list.join("\n\n");

/**
 * Loads the approved draft content into an empty database: clinic settings, the doctor,
 * homepage text, the 6 categories and 20 services, and the FAQs. Runs once; when categories
 * already exist it does nothing, so it is safe to run on every deploy.
 */
export async function seed(payload: Payload): Promise<boolean> {
  const { totalDocs } = await payload.count({ collection: "categories" });
  if (totalDocs > 0) {
    payload.logger.info("Seed: content already exists, nothing to do.");
    return false;
  }
  payload.logger.info("Seed: loading starting content…");

  // One database transaction: if anything fails, nothing is kept and the next start retries.
  const req = await createLocalReq({ context }, payload);
  const ownsTransaction = await initTransaction(req);
  try {
    // Doctor photo into the media library (local disk or R2, depending on the environment).
    const photo = await payload.create({
      collection: "media",
      locale: "ar",
      context,
      req,
      data: { alt: settings.ar.doctorPhoto.alt },
      filePath: path.resolve(process.cwd(), "public/images/dr-wael-ibrahim.jpg"),
    });
    await payload.update({
      collection: "media",
      id: photo.id,
      locale: "en",
      context,
      req,
      data: { alt: settings.en.doctorPhoto.alt },
    });

    for (const locale of locales) {
      const s = settings[locale];
      await payload.updateGlobal({
        slug: "settings",
        locale,
        context,
        req,
        data: {
          clinicName: s.clinicName,
          phonePrimary: s.phones.primary,
          phoneSecondary: s.phones.secondary,
          whatsapp: s.whatsapp,
          emails: s.emails.map((email) => ({ email })),
          socials: s.socials.map(({ kind, url }) => ({ kind, url })),
          address: s.address,
          area: s.area,
          mapUrl: s.mapUrl,
          mapLocation: "3W8M+QC2",
          siteLayout: s.layout,
          booking: {
            whatsappEnabled: true,
            callEnabled: true,
            formEnabled: false,
            notifyEmail: s.emails[0],
          },
          hours: s.hours.map((h) =>
            h.closed
              ? { day: String(h.day) as Day, closed: true }
              : { day: String(h.day) as Day, closed: false, opens: h.opens as Slot, closes: h.closes as Slot },
          ),
          whatsappMessages: { ...s.whatsappMessages, ...doctorMessages[locale] },
          seo: { description: siteDescription[locale] },
        },
      });

      const h = home[locale];
      await payload.updateGlobal({
        slug: "doctor",
        locale,
        context,
        req,
        data: {
          name: s.doctorName,
          title: s.doctorTitle,
          photo: photo.id,
          bio: paragraphs(h.about.body),
          credentials: h.about.credentials.map((text) => ({ text })),
          _status: "published",
        },
      });

      await payload.updateGlobal({
        slug: "home",
        locale,
        context,
        req,
        data: {
          hero: {
            eyebrow: h.hero.eyebrow,
            titleLine1: h.hero.title[0],
            titleLine2: h.hero.title[1],
            subtitle: h.hero.subtitle,
            badge: h.hero.badge,
            scrollHint: h.hero.scrollHint,
            story: h.hero.story,
            chips: h.hero.chips.map((text) => ({ text })),
          },
          trust: h.trust,
          orthodontics: h.orthodontics,
          services: h.services,
          why: h.why,
          cases: h.cases,
          about: { eyebrow: h.about.eyebrow },
          testimonials: h.testimonials,
          faq: h.faq,
          visit: h.visit,
          cta: h.cta,
          _status: "published",
        },
      });

      await payload.updateGlobal({
        slug: "privacy",
        locale,
        context,
        req,
        data: {
          title: locale === "ar" ? "سياسة الخصوصية" : "Privacy policy",
          content: privacyRichText(locale) as never,
          _status: "published",
        },
      });
    }

    // Categories, then services in display order (the order they are created in).
    const categoryIds = new Map<string, number>();
    for (const category of categories) {
      const created = await payload.create({
        collection: "categories",
        locale: "ar",
        context,
        req,
        data: {
          slug: category.slug,
          icon: category.icon,
          isPrimary: category.isPrimary,
          name: category.name.ar,
          description: category.description.ar,
        },
      });
      await payload.update({
        collection: "categories",
        id: created.id,
        locale: "en",
        context,
        req,
        data: { name: category.name.en, description: category.description.en },
      });
      categoryIds.set(category.slug, created.id);
    }

    const serviceIds = new Map<string, number>();
    for (const service of services) {
      const detail = serviceDetails[service.slug];
      const localized = (locale: Locale) => {
        const d = detail?.[locale];
        return {
          name: service.name[locale],
          summary: service.summary[locale],
          ...(d
            ? {
                intro: paragraphs(d.intro),
                suitableFor: d.suitableFor.map((text) => ({ text })),
                facts: d.facts,
                steps: d.steps,
              }
            : {}),
        };
      };
      const created = await payload.create({
        collection: "services",
        locale: "ar",
        context,
        req,
        data: {
          slug: service.slug,
          category: categoryIds.get(service.categorySlug)!,
          hidden: false,
          _status: "published",
          ...localized("ar"),
        },
      });
      await payload.update({
        collection: "services",
        id: created.id,
        locale: "en",
        context,
        req,
        data: { ...localized("en"), _status: "published" },
      });
      serviceIds.set(service.slug, created.id);
    }

    // FAQs: each service's own questions (its "learn more" panel), then the general ones for the
    // FAQ section. Arabic and English lists match.
    const faqGroups: { service?: string; items: Record<Locale, { question: string; answer: string }[]> }[] = [
      ...Object.entries(serviceDetails).map(([slug, detail]) => ({
        service: slug,
        items: { ar: detail.ar.faqs, en: detail.en.faqs },
      })),
      { items: homeFaqs },
    ];
    for (const group of faqGroups) {
      for (const [index, faq] of group.items.ar.entries()) {
        const created = await payload.create({
          collection: "faqs",
          locale: "ar",
          context,
          req,
          data: {
            ...faq,
            service: group.service ? serviceIds.get(group.service) : undefined,
            hidden: false,
            _status: "published",
          },
        });
        const english = group.items.en[index];
        if (english) {
          await payload.update({
            collection: "faqs",
            id: created.id,
            locale: "en",
            context,
            req,
            data: { ...english, _status: "published" },
          });
        }
      }
    }

    payload.logger.info(
      `Seed: done (${categories.length} categories, ${services.length} services, settings, doctor, homepage).`,
    );
    if (ownsTransaction) await commitTransaction(req);
  } catch (error) {
    if (ownsTransaction) await killTransaction(req);
    throw error;
  }
  return true;
}
