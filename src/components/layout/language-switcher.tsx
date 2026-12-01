"use client";

import { Languages } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Links to the same page in the other language. */
export function LanguageSwitcher({
  target,
  label,
  ariaLabel,
  className,
}: {
  target: Locale;
  label: string;
  ariaLabel: string;
  className?: string;
}) {
  const pathname = usePathname() ?? "/";
  const segments = pathname.split("/");
  if (isLocale(segments[1])) segments[1] = target;
  else segments.splice(1, 0, target);
  const href = segments.join("/") || `/${target}`;

  return (
    <Link
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 hover:text-brand-700",
        className,
      )}
    >
      <Languages aria-hidden className="size-4" strokeWidth={1.75} />
      {label}
    </Link>
  );
}
