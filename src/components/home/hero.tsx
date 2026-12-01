import { Award, Star } from "lucide-react";
import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { format } from "@/i18n/format";
import type { ClinicSettings, HomeContent } from "@/lib/data/types";
import { BrandIcon } from "@/components/icons/brand-icon";
import { ButtonLink } from "@/components/ui/button";

export function Hero({
  content,
  settings,
  dict,
  bookHref,
  whatsappHref,
}: {
  content: HomeContent["hero"];
  settings: ClinicSettings;
  dict: Dictionary;
  bookHref: string;
  whatsappHref: string;
}) {
  const reviews = settings.googleReviews;
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-brand-50 via-brand-50/40 to-white">
      <div
        aria-hidden
        className="absolute inset-0 bg-dots [mask-image:radial-gradient(60%_60%_at_80%_20%,black,transparent)] rtl:[mask-image:radial-gradient(60%_60%_at_20%_20%,black,transparent)]"
      />
      <div className="relative container-page grid items-center gap-14 pt-12 pb-20 md:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pt-20 lg:pb-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-brand-700 shadow-sm">
            <span aria-hidden className="size-1.5 rounded-full bg-gold-500" />
            {content.eyebrow}
          </p>
          <h1 className="mt-6 text-[2.35rem] leading-[1.15] font-bold tracking-tight text-ink md:text-5xl lg:text-[3.35rem]">
            {content.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl">{content.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href={bookHref} size="lg">
              {dict.actions.bookVisit}
            </ButtonLink>
            <ButtonLink
              href={whatsappHref}
              variant="whatsapp"
              size="lg"
              icon={<BrandIcon kind="whatsapp" className="size-5" />}
            >
              {dict.actions.chatOnWhatsapp}
            </ButtonLink>
          </div>
          {reviews ? (
            <a
              href={reviews.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-3 text-sm text-muted hover:text-ink"
            >
              <span className="flex text-gold-500" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </span>
              <span>
                <strong className="text-ink">{reviews.rating.toFixed(1)}</strong> · {dict.labels.googleRating} ·{" "}
                {format(dict.labels.reviewsCount, { count: reviews.count })}
              </span>
            </a>
          ) : null}
        </div>

        <div className="relative mx-auto w-full max-w-[26rem] lg:ms-auto lg:me-0">
          <div
            aria-hidden
            className="absolute -inset-2 translate-x-2 translate-y-2 rounded-[2.25rem] border border-gold-300 sm:-inset-3 sm:translate-x-3 sm:translate-y-3 rtl:-translate-x-2 sm:rtl:-translate-x-3"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brand-100 shadow-[var(--shadow-lift)]">
            <Image
              src={settings.doctorPhoto.src}
              alt={settings.doctorPhoto.alt}
              fill
              priority
              sizes="(min-width: 1024px) 26rem, 90vw"
              className="object-cover object-[50%_20%]"
            />
          </div>
          <div className="absolute start-4 -bottom-6 flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-[var(--shadow-soft)] sm:-start-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-gold-200/60 text-gold-700">
              <Award aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <span className="leading-tight">
              <span className="block font-semibold text-ink">{settings.doctorName}</span>
              <span className="block text-[0.82rem] text-muted">{content.badge}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
