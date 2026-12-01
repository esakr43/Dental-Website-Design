import type { HomeContent } from "@/lib/data/types";

export function TrustBar({ items }: { items: HomeContent["trust"] }) {
  return (
    <div className="relative z-10 container-page -mt-10">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-[var(--shadow-soft)] md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col items-center bg-white px-4 py-6 text-center">
            <dt className="order-2 mt-1 text-sm text-muted">{item.label}</dt>
            <dd className="order-1 text-2xl font-bold text-brand-700">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
