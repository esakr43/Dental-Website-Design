"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * Header link. Page links (pages layout) navigate in place and mark the current page;
 * section anchors (single page) stay plain links for smooth scrolling.
 */
export function NavLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  const pathname = usePathname();
  if (!href.startsWith("/")) return <a href={href} {...props} />;
  const current = !href.includes("#") && pathname === href;
  return <Link href={href} aria-current={current ? "page" : undefined} {...props} />;
}
