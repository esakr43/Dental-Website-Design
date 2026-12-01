import { reveal } from "@/lib/reveal";

export function StepsTimeline({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="relative grid gap-4 md:grid-cols-5 md:gap-5">
      <span
        aria-hidden
        className="absolute inset-x-[10%] top-6 hidden h-px bg-linear-to-r from-brand-200 via-gold-300 to-brand-200 md:block"
      />
      {steps.map((step, index) => (
        <li
          key={step.title}
          {...reveal(index)}
          className="relative flex gap-4 md:flex-col md:items-center md:text-center"
        >
          <span className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-white text-lg font-bold text-brand-700 shadow-sm">
            {index + 1}
          </span>
          <div className="md:mt-2">
            <h3 className="font-bold text-ink">{step.title}</h3>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
