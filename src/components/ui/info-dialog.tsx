"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A button that opens a panel over the page (native <dialog>). The panel content is rendered
 * on the server and stays in the HTML, so search engines still read it.
 */
export function InfoDialog({
  trigger,
  triggerClassName,
  title,
  closeLabel,
  children,
}: {
  trigger: ReactNode;
  triggerClassName?: string;
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onClose = () => document.documentElement.classList.remove("dialog-open");
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  const open = () => {
    ref.current?.showModal();
    document.documentElement.classList.add("dialog-open");
  };

  return (
    <>
      <button type="button" onClick={open} className={triggerClassName} aria-haspopup="dialog">
        {trigger}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        // Native scrolling inside the panel (the smooth-scroll library leaves it alone).
        data-lenis-prevent=""
        onClick={(event) => {
          // A click on the dimmed backdrop (the dialog element itself) closes it, and so does
          // following a link (e.g. "Book" jumping to the form further down the page).
          const target = event.target as HTMLElement;
          if (target === ref.current || target.closest("a")) ref.current?.close();
        }}
        className={cn(
          "info-dialog m-auto max-h-[min(88dvh,52rem)] w-[min(100%-2rem,46rem)] overflow-y-auto overscroll-contain rounded-[1.5rem] bg-ivory p-0 text-ink shadow-[0_40px_80px_-30px_rgb(23_19_15/0.6)] ring-1 ring-gold-300/60",
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-ivory/95 px-6 py-4 backdrop-blur">
          <h2 id={titleId} className="text-2xl font-semibold text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={closeLabel}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-50"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </dialog>
    </>
  );
}
