import { Quote, Star, UserRound } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { ClinicSettings, SectionHeading as Heading, Testimonial } from "@/lib/data/types";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function TestimonialsSection({
  content,
  testimonials,
  settings,
  dict,
}: {
  content: Heading;
  testimonials: Testimonial[];
  settings: ClinicSettings;
  dict: Dictionary;
}) {
  const googleUrl = settings.googleReviews?.url ?? settings.mapUrl;
  return (
    <Section labelledBy="reviews-title">
      <SectionHeading
        id="reviews-title"
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
        action={
          <ButtonLink href={googleUrl} variant="secondary">
            {dict.actions.googleReviews}
          </ButtonLink>
        }
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {testimonials.map((item, index) => (
          <li
            key={item.id}
            {...reveal(index)}
            className={cn(
              "flex flex-col rounded-[var(--radius-card)] p-7",
              item.isPlaceholder ? "border border-dashed border-brand-300 bg-brand-50/50" : "bg-white ring-1 ring-line",
            )}
          >
            <div className="mb-5 flex items-center justify-between">
              <Quote aria-hidden className="size-8 text-gold-500 rtl:-scale-x-100" strokeWidth={1.5} />
              <span className="flex text-gold-500" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={cn("size-4", item.isPlaceholder ? "opacity-30" : "fill-current")} />
                ))}
              </span>
            </div>
            <blockquote
              className={cn("flex-1 text-lg leading-relaxed", item.isPlaceholder ? "text-muted" : "text-ink")}
            >
              {item.quote}
            </blockquote>
            <p className="mt-6 flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700"
              >
                {item.isPlaceholder ? <UserRound className="size-5" strokeWidth={1.75} /> : item.name.slice(0, 1)}
              </span>
              <span>
                <span className="block font-semibold text-ink">{item.name}</span>
                {item.isPlaceholder ? (
                  <span className="block text-sm text-brand-700">{dict.labels.placeholderReview}</span>
                ) : item.serviceName ? (
                  <span className="block text-sm text-muted">{item.serviceName}</span>
                ) : null}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
