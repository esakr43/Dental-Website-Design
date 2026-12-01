"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/i18n/config";
import type { CategoryIcon as CategoryIconName } from "@/lib/data/types";
import { CategoryIcon } from "@/components/icons/category-icon";
import { buttonClasses } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";

export type MobileNavLink = { href: string; label: string };

export function MobileNav({
  links,
  categories,
  labels,
  bookHref,
  switchTo,
}: {
  locale: Locale;
  links: MobileNavLink[];
  categories: (MobileNavLink & { icon: CategoryIconName })[];
  labels: {
    open: string;
    close: string;
    book: string;
    services: string;
    switchLanguage: string;
    switchLanguageLabel: string;
  };
  bookHref: string;
  switchTo: Locale;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-50"
      >
        {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
      </button>

      {/* Portalled to <body>: the header's backdrop blur would otherwise trap this fixed panel. */}
      {open
        ? createPortal(
            <div
              id={panelId}
              className="fixed inset-x-0 top-18 bottom-0 z-40 overflow-y-auto border-t border-line bg-white md:top-27 lg:hidden"
            >
              <nav className="container-page flex flex-col gap-8 py-6 pb-28">
                <ul className="flex flex-col">
                  {links.map((link) => (
                    <li key={link.href} className="border-b border-line">
                      <Link
                        href={link.href}
                        onClick={close}
                        className="flex h-14 items-center text-lg font-semibold text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div>
                  <p className="mb-3 text-sm font-semibold text-muted">{labels.services}</p>
                  <ul className="grid grid-cols-2 gap-2">
                    {categories.map((category) => (
                      <li key={category.href}>
                        <Link
                          href={category.href}
                          onClick={close}
                          className="flex h-full items-center gap-2.5 rounded-xl border border-line p-3 text-[0.95rem] font-medium text-ink"
                        >
                          <CategoryIcon name={category.icon} className="size-5 shrink-0 text-brand-600" />
                          {category.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-3">
                  <Link href={bookHref} onClick={close} className={buttonClasses("primary", "lg", "w-full")}>
                    {labels.book}
                  </Link>
                  <LanguageSwitcher
                    target={switchTo}
                    label={labels.switchLanguage}
                    ariaLabel={labels.switchLanguageLabel}
                    className="justify-center border border-line"
                  />
                </div>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
