import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Temporary lockup: the tooth mark cropped from the clinic's logo plus a typeset wordmark.
 * Replaced by the vector logo once the clinic sends it (open item in the plan).
 */
export function Logo({
  href,
  label,
  tone = "dark",
  className,
}: {
  href: string;
  label: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link href={href} aria-label={label} className={cn("flex items-center gap-2.5", className)}>
      <Image src="/brand/logo-mark.png" alt="" width={139} height={216} priority className="h-11 w-auto" />
      <span dir="ltr" className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.45rem] font-semibold tracking-[0.12em] uppercase",
            tone === "dark" ? "text-ink" : "text-white",
          )}
        >
          Gemstones
        </span>
        <span
          className={cn(
            "mt-1 text-[0.62rem] font-semibold tracking-[0.42em] uppercase",
            tone === "dark" ? "text-gold-700" : "text-gold-300",
          )}
        >
          Dentistry
        </span>
      </span>
    </Link>
  );
}
