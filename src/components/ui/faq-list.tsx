import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/data/types";

/** Native disclosure widgets: accessible, no JavaScript, one open at a time via `name`. */
export function FaqList({ items, group }: { items: Faq[]; group: string }) {
  return (
    <div className="divide-y divide-line rounded-[var(--radius-card)] bg-white ring-1 ring-line">
      {items.map((item, index) => (
        <details key={item.question} name={group} open={index === 0} className="group px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-start text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {item.question}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-transform duration-200 group-open:rotate-180">
              <ChevronDown aria-hidden className="size-4" />
            </span>
          </summary>
          <p className="-mt-1 pb-6 leading-relaxed text-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
