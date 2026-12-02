import { BadgeCheck } from "lucide-react";
import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { ClinicSettings, HomeContent } from "@/lib/data/types";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function AboutSection({
  content,
  settings,
  dict,
  aboutHref,
}: {
  content: HomeContent["about"];
  settings: ClinicSettings;
  dict: Dictionary;
  aboutHref: string;
}) {
  return (
    <Section tone="tint" labelledBy="about-title">
      <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div {...reveal(0, "zoom")} className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div
            aria-hidden
            className="absolute -inset-2 translate-x-2 translate-y-2 rounded-[2.25rem] bg-gold-200/50 sm:-inset-3 sm:translate-x-3 sm:translate-y-3 rtl:-translate-x-2 sm:rtl:-translate-x-3"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brand-100">
            <Image
              src={settings.doctorPhoto.src}
              alt={settings.doctorPhoto.alt}
              fill
              sizes="(min-width: 1024px) 28rem, 90vw"
              className="object-cover object-[50%_20%]"
            />
          </div>
        </div>

        <div {...reveal(1)}>
          <p className="mb-3 flex items-center gap-3 text-sm font-semibold tracking-wide text-brand-700">
            <span aria-hidden className="reveal-line h-px w-8 bg-gold-500" />
            {content.eyebrow}
          </p>
          <h2 id="about-title" data-split="words" className="text-3xl font-bold text-ink md:text-4xl">
            {content.title}
          </h2>
          {content.subtitle ? <p className="mt-2 text-lg font-medium text-brand-700">{content.subtitle}</p> : null}
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            {content.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {content.credentials.map((credential) => (
              <li key={credential} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
                <BadgeCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-500" strokeWidth={1.75} />
                <span className="text-[0.95rem] leading-snug font-medium text-ink">{credential}</span>
              </li>
            ))}
          </ul>
          <ButtonLink href={aboutHref} variant="secondary" className="mt-8">
            {dict.actions.aboutDoctor}
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
