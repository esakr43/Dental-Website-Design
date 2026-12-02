import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/reveal";

type Tone = "white" | "tint" | "surface";

const tones: Record<Tone, string> = {
  white: "bg-white",
  tint: "bg-brand-50/70",
  surface: "bg-surface",
};

export function Section({
  id,
  tone = "white",
  className,
  children,
  labelledBy,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-24 py-16 md:py-24", tones[tone], className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  align = "start",
  action,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "start" | "center";
  action?: ReactNode;
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div
      {...reveal(0, "fade")}
      className={cn(
        "mb-10 flex flex-col gap-6 md:mb-12",
        !centered && action && "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto text-center")}>
        {eyebrow ? (
          <p
            className={cn(
              "mb-3 flex items-center gap-3 text-sm font-semibold tracking-wide text-brand-700",
              centered && "justify-center",
            )}
          >
            <span aria-hidden className="reveal-line h-px w-8 bg-gold-500" />
            {eyebrow}
          </p>
        ) : null}
        <h2 id={id} data-split="words" className="text-3xl leading-tight font-bold text-ink md:text-4xl">
          {title}
        </h2>
        {subtitle ? (
          <p data-split="fade" className="mt-4 text-lg leading-relaxed text-muted">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
