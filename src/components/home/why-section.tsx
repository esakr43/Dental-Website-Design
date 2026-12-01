import { Award, ShieldCheck, UserCheck, Zap, type LucideIcon } from "lucide-react";
import type { HomeContent } from "@/lib/data/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

const icons: Record<HomeContent["why"]["items"][number]["icon"], LucideIcon> = {
  sterile: ShieldCheck,
  laser: Zap,
  experience: Award,
  personal: UserCheck,
};

export function WhySection({ content }: { content: HomeContent["why"] }) {
  return (
    <Section tone="surface" labelledBy="why-title">
      <SectionHeading id="why-title" eyebrow={content.eyebrow} title={content.title} align="center" />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {content.items.map((item, index) => {
          const Icon = icons[item.icon];
          return (
            <li
              key={item.title}
              {...reveal(index)}
              className="rounded-[var(--radius-card)] bg-white p-7 text-center ring-1 ring-line"
            >
              <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-gold-300 ring-offset-4">
                <Icon aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
              <h3 className="text-lg font-bold text-ink">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{item.body}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
