import { CheckCircle2, Clock, Repeat, Users, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { format } from "@/i18n/format";
import { primaryBooking, priceWhatsapp } from "@/lib/booking";
import type { ClinicSettings, ServiceSummary } from "@/lib/data/types";
import { BrandIcon } from "@/components/icons/brand-icon";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { InfoDialog } from "@/components/ui/info-dialog";

const factIcons: LucideIcon[] = [Clock, Repeat, Users];

/** "Learn more" button on a service card; opens the service's details over the page. */
export function ServiceLearnMore({
  service,
  settings,
  dict,
  className,
}: {
  service: ServiceSummary;
  settings: ClinicSettings;
  dict: Dictionary;
  className?: string;
}) {
  // Services without written details still open with their summary and the booking buttons.
  const details = service.details ?? { intro: [], suitableFor: [], steps: [], facts: [], faqs: [], image: null };
  const book = primaryBooking(settings, dict);
  const price = priceWhatsapp(settings, service.name);

  return (
    <InfoDialog
      title={service.name}
      closeLabel={dict.actions.close}
      triggerClassName={className}
      trigger={
        <>
          {dict.actions.learnMore}
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100">
            →
          </span>
        </>
      }
    >
      <div className="space-y-8">
        <p className="text-lg leading-relaxed text-muted">{service.summary}</p>

        {details.image ? (
          <Image
            src={details.image.src}
            width={details.image.width}
            height={details.image.height}
            alt={details.image.alt}
            sizes="(min-width: 768px) 44rem, 100vw"
            className="aspect-[16/9] w-full rounded-2xl object-cover ring-1 ring-line"
          />
        ) : null}

        {details.facts.length > 0 ? (
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {details.facts.map((fact, index) => {
              const Icon = factIcons[index % factIcons.length] ?? Clock;
              return (
                <div key={fact.label} className="flex items-start gap-3 bg-white p-4">
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-700" strokeWidth={1.75} />
                  <div>
                    <dt className="text-sm text-muted">{fact.label}</dt>
                    <dd className="font-semibold text-ink">{fact.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        ) : null}

        {details.intro.length > 0 ? (
          <section>
            <h3 className="mb-3 text-xl font-semibold text-ink">
              {format(dict.service.whatIs, { service: service.name })}
            </h3>
            <div className="space-y-3 leading-relaxed text-muted">
              {details.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ) : null}

        {details.suitableFor.length > 0 ? (
          <section>
            <h3 className="mb-3 text-xl font-semibold text-ink">{dict.service.suitableFor}</h3>
            <ul className="space-y-2.5">
              {details.suitableFor.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-700" strokeWidth={1.75} />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {details.steps.length > 0 ? (
          <section>
            <h3 className="mb-4 text-xl font-semibold text-ink">{dict.service.steps}</h3>
            <ol className="space-y-4">
              {details.steps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold-300 bg-white font-semibold text-gold-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{step.title}</p>
                    <p className="mt-1 leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {details.faqs.length > 0 ? (
          <section>
            <h3 className="mb-4 text-xl font-semibold text-ink">{dict.service.faq}</h3>
            <FaqList items={details.faqs} group={`faq-${service.slug}`} />
          </section>
        ) : null}

        {book || price ? (
          <div className="flex flex-wrap gap-3 border-t border-line pt-6">
            {book ? (
              <ButtonLink href={book.href} size="lg">
                {book.label}
              </ButtonLink>
            ) : null}
            {price ? (
              <ButtonLink
                href={price}
                variant="whatsapp"
                size="lg"
                icon={<BrandIcon kind="whatsapp" className="size-5" />}
              >
                {dict.actions.askPrice}
              </ButtonLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </InfoDialog>
  );
}
