import { CheckCircle2, Clock, Repeat, Users, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { localeDirection } from "@/i18n/config";
import { format } from "@/i18n/format";
import { getDictionary, getLocale } from "@/i18n/server";
import { whatsappHref } from "@/lib/contact";
import { getClinicSettings, getHomeContent, getService, getServiceParams } from "@/lib/data";
import { reveal } from "@/lib/reveal";
import { routes } from "@/lib/routes";
import { CaseGrid } from "@/components/home/cases-section";
import { BrandIcon } from "@/components/icons/brand-icon";
import { Breadcrumbs } from "@/components/service/breadcrumbs";
import { StepsTimeline } from "@/components/service/steps-timeline";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonLink } from "@/components/ui/button";
import { CtaBand } from "@/components/ui/cta-band";
import { FaqList } from "@/components/ui/faq-list";
import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { Section } from "@/components/ui/section";

const factIcons: LucideIcon[] = [Clock, Repeat, Users];

export async function generateStaticParams() {
  return getServiceParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services/[category]/[service]">): Promise<Metadata> {
  const { category, service: slug } = await params;
  const locale = await getLocale();
  const [service, settings] = await Promise.all([getService(locale, category, slug), getClinicSettings(locale)]);
  if (!service) return {};
  const path = (l: "ar" | "en") => routes.service(l, category, slug);
  return {
    title: service.seo.title || `${service.name} · ${settings.area}`,
    description: service.seo.description || service.summary,
    alternates: { canonical: path(locale), languages: { ar: path("ar"), en: path("en"), "x-default": path("ar") } },
  };
}

export default async function ServicePage({ params }: PageProps<"/[locale]/services/[category]/[service]">) {
  const { category, service: slug } = await params;
  const locale = await getLocale();
  const [dict, settings, service, home] = await Promise.all([
    getDictionary(),
    getClinicSettings(locale),
    getService(locale, category, slug),
    getHomeContent(locale),
  ]);
  if (!service) notFound();

  const priceWhatsapp = whatsappHref(
    settings.whatsapp,
    format(settings.whatsappMessages.price, { service: service.name }),
  );
  const generalWhatsapp = whatsappHref(settings.whatsapp, settings.whatsappMessages.general);
  const hasDetails = service.intro.length > 0;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-b from-brand-50 to-white">
        <div
          aria-hidden
          className="absolute inset-0 bg-dots [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <div className="relative container-page grid items-center gap-10 pt-8 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:pb-20">
          <div className="lg:col-span-2">
            <Breadcrumbs
              label={dict.labels.breadcrumb}
              items={[
                { href: routes.home(locale), label: dict.nav.home },
                { href: routes.services(locale), label: dict.nav.services },
                { href: routes.category(locale, category), label: service.categoryName },
                { label: service.name },
              ]}
            />
          </div>
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-brand-700">
              <span aria-hidden className="size-1.5 rounded-full bg-gold-500" />
              {service.categoryName}
            </p>
            <h1 data-split="words" className="mt-5 text-4xl font-bold tracking-tight text-ink md:text-5xl">
              {service.name}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted md:text-xl">{service.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={routes.book(locale)} size="lg">
                {dict.actions.bookVisit}
              </ButtonLink>
              <ButtonLink
                href={priceWhatsapp}
                variant="secondary"
                size="lg"
                icon={<BrandIcon kind="whatsapp" className="size-5 text-[#1da851]" />}
              >
                {dict.actions.askPrice}
              </ButtonLink>
            </div>
          </div>
          {service.image ? (
            <Image
              src={service.image.src}
              width={service.image.width}
              height={service.image.height}
              alt={service.image.alt}
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[4/3] w-full rounded-[var(--radius-card)] object-cover shadow-[var(--shadow-soft)] ring-1 ring-line"
            />
          ) : (
            <MediaPlaceholder label={dict.labels.realPhotoSoon} className="aspect-[4/3] w-full" />
          )}
        </div>
      </section>

      {/* Quick facts */}
      {service.facts.length > 0 ? (
        <div className="relative z-10 container-page -mt-6">
          <dl
            {...reveal(0, "fade")}
            className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-[var(--shadow-soft)] md:grid-cols-3"
          >
            {service.facts.map((fact, index) => {
              const Icon = factIcons[index % factIcons.length] ?? Clock;
              return (
                <div key={fact.label} className="flex items-center gap-4 bg-white p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <dt className="text-sm text-muted">{fact.label}</dt>
                    <dd className="font-semibold text-ink">{fact.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      ) : null}

      {hasDetails ? (
        <Section labelledBy="intro-title">
          <div {...reveal()} className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <div>
              <h2 data-split="words" id="intro-title" className="text-3xl font-bold text-ink">
                {format(dict.service.whatIs, { service: service.name })}
              </h2>
              <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted">
                {service.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            {service.suitableFor.length > 0 ? (
              <div className="rounded-[var(--radius-card)] bg-surface p-7 ring-1 ring-line">
                <h2 className="text-xl font-bold text-ink">{dict.service.suitableFor}</h2>
                <ul className="mt-5 space-y-3.5">
                  {service.suitableFor.map((item) => (
                    <li key={item} className="flex gap-3">
                      <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" strokeWidth={1.75} />
                      <span className="leading-relaxed text-ink">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Section>
      ) : (
        <Section>
          <p className="mx-auto max-w-2xl rounded-[var(--radius-card)] bg-surface p-8 text-center text-lg text-muted ring-1 ring-line">
            {dict.service.detailsSoon}
          </p>
        </Section>
      )}

      {service.steps.length > 0 ? (
        <Section tone="tint" labelledBy="steps-title">
          <h2 data-split="words" id="steps-title" className="mb-12 text-center text-3xl font-bold text-ink">
            {dict.service.steps}
          </h2>
          <StepsTimeline steps={service.steps} />
        </Section>
      ) : null}

      {service.cases.length > 0 ? (
        <Section labelledBy="results-title">
          <h2 data-split="words" id="results-title" className="mb-10 text-3xl font-bold text-ink">
            {dict.service.results}
          </h2>
          <CaseGrid cases={service.cases} dict={dict} dir={localeDirection[locale]} />
        </Section>
      ) : null}

      <Section tone={service.cases.length > 0 ? "surface" : "white"} labelledBy="service-faq-title">
        <div {...reveal()} className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          {service.faqs.length > 0 ? (
            <div>
              <h2 data-split="words" id="service-faq-title" className="mb-8 text-3xl font-bold text-ink">
                {dict.service.faq}
              </h2>
              <FaqList items={service.faqs} group={`faq-${service.slug}`} />
            </div>
          ) : (
            <span />
          )}
          <aside className="h-fit rounded-[var(--radius-card)] bg-brand-700 p-7 text-white lg:sticky lg:top-32">
            <h2 className="text-2xl font-bold">{dict.service.priceTitle}</h2>
            <p className="mt-3 leading-relaxed text-brand-50">{dict.service.priceBody}</p>
            <ButtonLink
              href={priceWhatsapp}
              variant="outline-light"
              className="mt-6 w-full [&>svg]:text-[#25d366]"
              icon={<BrandIcon kind="whatsapp" className="size-[18px]" />}
            >
              {dict.actions.askPrice}
            </ButtonLink>
          </aside>
        </div>
      </Section>

      {service.related.length > 0 ? (
        <Section labelledBy="related-title">
          <h2 data-split="words" id="related-title" className="mb-8 text-3xl font-bold text-ink">
            {dict.service.related}
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {service.related.map((item, index) => (
              <li
                key={item.slug}
                {...reveal(index)}
                className="relative flex flex-col rounded-[var(--radius-card)] border border-line p-6 transition-[box-shadow,border-color] hover:border-brand-200 hover:shadow-[var(--shadow-soft)]"
              >
                <h3 className="text-lg font-bold text-ink">{item.name}</h3>
                <p className="mt-2 mb-5 flex-1 leading-relaxed text-muted">{item.summary}</p>
                <ArrowLink
                  href={routes.service(locale, item.categorySlug, item.slug)}
                  className="after:absolute after:inset-0 after:content-['']"
                >
                  {dict.actions.learnMore}
                </ArrowLink>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand
        title={home.cta.title}
        body={home.cta.body}
        bookHref={routes.book(locale)}
        bookLabel={dict.actions.bookVisit}
        whatsappHref={generalWhatsapp}
        whatsappLabel={dict.actions.chatOnWhatsapp}
      />
    </>
  );
}
