import { MessageCircleQuestion, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { generalWhatsapp, sectionIds } from "@/lib/booking";
import { telHref } from "@/lib/contact";
import type { ClinicSettings, Faq, SectionHeading as Heading } from "@/lib/data/types";
import { BrandIcon } from "@/components/icons/brand-icon";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { Section } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function FaqSection({
  content,
  faqs,
  settings,
  dict,
}: {
  content: Heading;
  faqs: Faq[];
  settings: ClinicSettings;
  dict: Dictionary;
}) {
  if (faqs.length === 0) return null;
  const whatsapp = generalWhatsapp(settings);
  const call = settings.booking.call ? telHref(settings.phones.primary) : null;
  return (
    <Section id={sectionIds.faq} tone="surface" labelledBy="faq-title">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div {...reveal(0)}>
          <p className="mb-3 flex items-center gap-3 text-sm font-semibold tracking-wide text-brand-700">
            <span aria-hidden className="reveal-line h-px w-8 bg-gold-500" />
            {content.eyebrow}
          </p>
          <h2 id="faq-title" data-split="words" className="text-3xl font-bold text-ink md:text-4xl">
            {content.title}
          </h2>
          {whatsapp || call ? (
            <div className="mt-10 rounded-[var(--radius-card)] bg-brand-700 p-6 text-white">
              <MessageCircleQuestion aria-hidden className="mb-4 size-8 text-gold-300" strokeWidth={1.5} />
              <p className="mb-5 leading-relaxed text-brand-50">{dict.service.priceBody}</p>
              {whatsapp ? (
                <ButtonLink
                  href={whatsapp}
                  variant="outline-light"
                  className="[&>svg]:text-[#25d366]"
                  icon={<BrandIcon kind="whatsapp" className="size-[18px]" />}
                >
                  {dict.actions.chatOnWhatsapp}
                </ButtonLink>
              ) : call ? (
                <ButtonLink href={call} variant="outline-light" icon={<Phone aria-hidden className="size-[18px]" />}>
                  {dict.actions.call}
                </ButtonLink>
              ) : null}
            </div>
          ) : null}
        </div>
        <div {...reveal(1)}>
          <FaqList items={faqs} group="home-faq" />
        </div>
      </div>
    </Section>
  );
}
