import { CalendarCheck, Phone } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/icons/brand-icon";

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

/** Three-button bar on phones: call, WhatsApp, book. */
export function MobileActionBar({
  callHref,
  whatsappHref,
  bookHref,
  labels,
}: {
  callHref: string;
  whatsappHref: string;
  bookHref: string;
  labels: { call: string; whatsapp: string; book: string };
}) {
  const item = "flex flex-col items-center justify-center gap-1 text-[0.78rem] font-semibold";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="grid h-16 grid-cols-3">
        <a href={callHref} className={`${item} text-ink`}>
          <Phone aria-hidden className="size-5 text-brand-600" />
          {labels.call}
        </a>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${item} text-ink`}>
          <BrandIcon kind="whatsapp" className="size-5 text-[#1da851]" />
          {labels.whatsapp}
        </a>
        <Link href={bookHref} className={`${item} m-1.5 rounded-xl bg-brand-600 text-white`}>
          <CalendarCheck aria-hidden className="size-5" />
          {labels.book}
        </Link>
      </div>
    </div>
  );
}
