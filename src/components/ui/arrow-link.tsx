import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Text link with a direction-aware arrow (points left in Arabic). */
export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group/arrow inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-800",
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden
        className="size-4 transition-transform group-hover/arrow:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover/arrow:-translate-x-0.5"
      />
    </Link>
  );
}
