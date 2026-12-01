import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "whatsapp" | "light" | "outline-light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:translate-y-px";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white shadow-[0_10px_24px_-12px_rgb(14_124_134/0.8)] hover:bg-brand-700 hover:shadow-[0_14px_28px_-12px_rgb(14_124_134/0.9)]",
  secondary: "border border-brand-600/25 bg-white text-brand-700 hover:border-brand-600 hover:bg-brand-50",
  whatsapp: "bg-whatsapp text-ink hover:bg-[#1fc45d]",
  light: "bg-white text-brand-700 hover:bg-brand-50",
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
};

/** Internal paths use next/link; tel:, mailto: and external URLs use a plain anchor. */
export function ButtonLink({ href, variant, size, icon, className, children, ...rest }: ButtonLinkProps) {
  const classes = buttonClasses(variant, size, className);
  const isInternal = href.startsWith("/");

  if (isInternal) {
    return (
      <Link href={href} className={classes} {...rest}>
        {icon}
        {children}
      </Link>
    );
  }

  const isWeb = href.startsWith("http");
  return (
    <a href={href} className={classes} {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {icon}
      {children}
    </a>
  );
}
