import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "whatsapp" | "light" | "outline-light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:translate-y-px";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-ivory shadow-[0_14px_30px_-16px_rgb(43_37_32/0.85)] ring-1 ring-gold-500/30 hover:bg-brand-800 hover:ring-gold-500/70",
  secondary: "border border-gold-300 bg-white/70 text-ink hover:border-gold-500 hover:bg-white",
  // Quiet ivory button; only the WhatsApp mark keeps its green so it stays recognisable.
  whatsapp: "border border-gold-300 bg-white/70 text-ink hover:border-gold-500 hover:bg-white [&>svg]:text-[#1da851]",
  light: "bg-ivory text-ink hover:bg-white",
  "outline-light": "border border-white/40 text-white hover:border-white hover:bg-white/10",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-13 px-7 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  /** Leans towards the gold cursor on desktop (see lib/motion/cursor.ts). */
  magnetic?: boolean;
};

/** Internal paths use next/link; tel:, mailto: and external URLs use a plain anchor. */
export function ButtonLink({ href, variant, size, icon, magnetic, className, children, ...rest }: ButtonLinkProps) {
  const classes = buttonClasses(variant, size, className);
  const magnetProps = magnetic ? { "data-magnetic": "" } : {};
  const isInternal = href.startsWith("/");

  if (isInternal) {
    return (
      <Link href={href} className={classes} {...magnetProps} {...rest}>
        {icon}
        {children}
      </Link>
    );
  }

  const isWeb = href.startsWith("http");
  return (
    <a
      href={href}
      className={classes}
      {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...magnetProps}
      {...rest}
    >
      {icon}
      {children}
    </a>
  );
}
