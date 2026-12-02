import type { CSSProperties } from "react";
import type { HomeContent } from "@/lib/data/types";
import { reveal } from "@/lib/reveal";

/** "+20" / "20+" -> prefix, number, suffix so the number can count up. */
function splitNumber(value: string) {
  const match = /^(\D*)(\d+)(\D*)$/.exec(value);
  return match ? { prefix: match[1], number: match[2], suffix: match[3] } : null;
}

export function TrustBar({ items }: { items: HomeContent["trust"] }) {
  return (
    <div className="relative z-10 container-page -mt-10">
      <dl
        {...reveal(0, "fade")}
        className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-[var(--shadow-soft)] md:grid-cols-4"
      >
        {items.map((item) => {
          const parts = splitNumber(item.value);
          return (
            <div key={item.label} className="flex flex-col items-center bg-white px-4 py-6 text-center">
              <dt className="order-2 mt-1 text-sm text-muted">{item.label}</dt>
              <dd className="order-1 font-display text-3xl font-semibold text-gold-700">
                {parts ? (
                  <>
                    <span className="sr-only">{item.value}</span>
                    <span aria-hidden>
                      {parts.prefix}
                      <span
                        className="count"
                        data-count-to={parts.number}
                        data-final={parts.number}
                        style={{ "--digits": parts.number.length } as CSSProperties}
                      />
                      {parts.suffix}
                    </span>
                  </>
                ) : (
                  item.value
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
