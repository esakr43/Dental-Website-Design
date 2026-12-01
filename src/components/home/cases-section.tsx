import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { CaseStudy, SectionHeading as Heading } from "@/lib/data/types";
import { ArrowLink } from "@/components/ui/arrow-link";
import { BeforeAfter } from "@/components/ui/before-after";
import { Section, SectionHeading } from "@/components/ui/section";
import { reveal } from "@/lib/reveal";

export function CaseGrid({ cases, dict, dir }: { cases: CaseStudy[]; dict: Dictionary; dir: "rtl" | "ltr" }) {
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {cases.map((item, index) => (
        <li key={item.id} {...reveal(index)}>
          <figure>
            <BeforeAfter
              before={item.before}
              after={item.after}
              dir={dir}
              labels={{
                before: dict.labels.before,
                after: dict.labels.after,
                hint: dict.labels.compareHint,
                placeholder: dict.labels.realPhotoSoon,
              }}
            />
            <figcaption className="mt-4 flex items-center justify-between gap-3">
              <span className="font-semibold text-ink">{item.title}</span>
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                {item.serviceName}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function CasesSection({
  content,
  cases,
  dict,
  dir,
  galleryHref,
}: {
  content: Heading;
  cases: CaseStudy[];
  dict: Dictionary;
  dir: "rtl" | "ltr";
  galleryHref: string;
}) {
  return (
    <Section labelledBy="cases-title">
      <SectionHeading
        id="cases-title"
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
        action={<ArrowLink href={galleryHref}>{dict.actions.allCases}</ArrowLink>}
      />
      <CaseGrid cases={cases} dict={dict} dir={dir} />
    </Section>
  );
}
