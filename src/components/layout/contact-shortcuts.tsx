import { CalendarCheck, Phone } from "lucide-react";
import { BrandIcon } from "@/components/icons/brand-icon";
import { cn } from "@/lib/cn";

/** Round WhatsApp button pinned to the corner on tablet and desktop. */
export function FloatingWhatsApp({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed end-6 bottom-6 z-30 hidden size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_28px_-8px_rgb(37_211_102/0.7)] transition-transform hover:scale-105 md:flex"
    >
      <BrandIcon kind="whatsapp" className="size-7" />
    </a>
  );
}

/** Bar on phones with the booking channels the doctor switched on (call, WhatsApp, form). */
export function MobileActionBar({
  callHref,
  whatsappHref,
  bookHref,
  labels,
}: {
  callHref: string | null;
  whatsappHref: string | null;
  bookHref: string | null;
  labels: { call: string; whatsapp: string; book: string };
}) {
  const count = [callHref, whatsappHref, bookHref].filter(Boolean).length;
  if (count === 0) return null;
  const item = "flex flex-col items-center justify-center gap-1 text-[0.78rem] font-semibold";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className={cn("grid h-16", count === 3 ? "grid-cols-3" : count === 2 ? "grid-cols-2" : "grid-cols-1")}>
        {callHref ? (
          <a href={callHref} className={`${item} text-ink`}>
            <Phone aria-hidden className="size-5 text-brand-600" />
            {labels.call}
          </a>
        ) : null}
        {whatsappHref ? (
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${item} text-ink`}>
            <BrandIcon kind="whatsapp" className="size-5 text-[#1da851]" />
            {labels.whatsapp}
          </a>
        ) : null}
        {bookHref ? (
          <a href={bookHref} className={`${item} m-1.5 rounded-xl bg-brand-600 text-white`}>
            <CalendarCheck aria-hidden className="size-5" />
            {labels.book}
          </a>
        ) : null}
      </div>
    </div>
  );
}
