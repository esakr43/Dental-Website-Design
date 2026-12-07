import { Quote, Star } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { sectionIds } from "@/lib/booking";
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
  // Hidden until the doctor publishes the first real review.
  if (testimonials.length === 0) return null;
  const googleUrl = settings.googleReviews?.url;
  return (
    <Section id={sectionIds.reviews} labelledBy="reviews-title">
      <SectionHeading
        id="reviews-title"
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
        action={
          googleUrl ? (
            <ButtonLink href={googleUrl} variant="secondary">
              {dict.actions.googleReviews}
            </ButtonLink>
          ) : undefined
        }
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {testimonials.map((item, index) => (
          <li
            key={item.id}
            {...reveal(index)}
            className="flex flex-col rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-line"
          >
            <div className="mb-5 flex items-center justify-between">
              <Quote aria-hidden className="size-8 text-gold-500 rtl:-scale-x-100" strokeWidth={1.5} />
              {item.rating ? (
                <span className="flex text-gold-500" role="img" aria-label={`${item.rating}/5`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      aria-hidden
                      className={cn("size-4", i < (item.rating ?? 0) ? "fill-current" : "opacity-30")}
                    />
                  ))}
                </span>
              ) : null}
            </div>
            <blockquote className="flex-1 text-lg leading-relaxed text-ink">{item.quote}</blockquote>
            {item.videoUrl ? (
              <a
                href={item.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 text-sm font-semibold text-brand-700 hover:text-gold-700"
              >
                ▶ {item.videoUrl.includes("youtu") ? "YouTube" : "Video"}
              </a>
            ) : null}
            <p className="mt-6 flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700"
              >
                {item.name.slice(0, 1)}
              </span>
              <span>
                <span className="block font-semibold text-ink">{item.name}</span>
                {item.serviceName ? <span className="block text-sm text-muted">{item.serviceName}</span> : null}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
