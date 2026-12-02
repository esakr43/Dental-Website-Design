import { MessageCircleQuestion } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { Faq, SectionHeading as Heading } from "@/lib/data/types";
import { BrandIcon } from "@/components/icons/brand-icon";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { Section } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function FaqSection({
  content,
  faqs,
  dict,
  faqHref,
  whatsappHref,
}: {
  content: Heading;
  faqs: Faq[];
  dict: Dictionary;
  faqHref: string;
  whatsappHref: string;
}) {
  return (
    <Section tone="surface" labelledBy="faq-title">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div {...reveal(0)}>
          <p className="mb-3 flex items-center gap-3 text-sm font-semibold tracking-wide text-brand-700">
            <span aria-hidden className="reveal-line h-px w-8 bg-gold-500" />
            {content.eyebrow}
          </p>
          <h2 id="faq-title" data-split="words" className="text-3xl font-bold text-ink md:text-4xl">
            {content.title}
          </h2>
          <ArrowLink href={faqHref} className="mt-5">
            {dict.actions.allFaqs}
          </ArrowLink>
          <div className="mt-10 rounded-[var(--radius-card)] bg-brand-700 p-6 text-white">
            <MessageCircleQuestion aria-hidden className="mb-4 size-8 text-gold-300" strokeWidth={1.5} />
            <p className="mb-5 leading-relaxed text-brand-50">{dict.service.priceBody}</p>
            <ButtonLink
              href={whatsappHref}
              variant="outline-light"
              className="[&>svg]:text-[#25d366]"
              icon={<BrandIcon kind="whatsapp" className="size-[18px]" />}
            >
              {dict.actions.chatOnWhatsapp}
            </ButtonLink>
          </div>
        </div>
        <div {...reveal(1)}>
          <FaqList items={faqs} group="home-faq" />
        </div>
      </div>
    </Section>
  );
}
