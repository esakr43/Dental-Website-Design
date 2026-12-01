"use client";

import { Camera, ChevronsLeftRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { ImageAsset } from "@/lib/data/types";
import { cn } from "@/lib/cn";

function Panel({
  image,
  tone,
  side,
  placeholderLabel,
}: {
  image: ImageAsset | null;
  tone: "before" | "after";
  side: "start" | "end";
  placeholderLabel: string;
}) {
  if (image) {
    return (
      <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
    );
  }
  return (
    <div
      className={cn(
        "absolute inset-0",
        tone === "before"
          ? "bg-linear-to-br from-[#f7efe1] to-[#ead9bb]"
          : "bg-linear-to-br from-brand-50 to-brand-200",
      )}
    >
      <div aria-hidden className="absolute inset-0 bg-dots opacity-50" />
      <div
        className={cn(
          "absolute top-1/2 flex w-1/2 -translate-y-1/2 flex-col items-center gap-1.5 px-3 text-center text-xs font-medium",
          side === "start" ? "start-0" : "end-0",
          tone === "before" ? "text-gold-700" : "text-brand-800",
        )}
      >
        <Camera aria-hidden className="size-5" strokeWidth={1.75} />
        {placeholderLabel}
      </div>
    </div>
  );
}

/**
 * Drag-to-compare slider. Uses a native range input, so it works with keyboard and screen
 * readers, and mirrors itself in right-to-left pages.
 */
export function BeforeAfter({
  before,
  after,
  labels,
  dir,
  className,
}: {
  before: ImageAsset | null;
  after: ImageAsset | null;
  labels: { before: string; after: string; hint: string; placeholder: string };
  dir: "rtl" | "ltr";
  className?: string;
}) {
  const [position, setPosition] = useState(50);
  const hidden = 100 - position;
  const clipPath = dir === "rtl" ? `inset(0 0 0 ${hidden}%)` : `inset(0 ${hidden}% 0 0)`;

  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] select-none", className)}>
      <Panel image={after} tone="after" side="end" placeholderLabel={labels.placeholder} />
      <div className="absolute inset-0" style={{ clipPath }}>
        <Panel image={before} tone="before" side="start" placeholderLabel={labels.placeholder} />
      </div>

      <span className="absolute start-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
        {labels.before}
      </span>
      <span className="absolute end-3 top-3 rounded-full bg-brand-700 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
        {labels.after}
      </span>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(15_42_51/0.08)] rtl:translate-x-1/2"
        style={{ insetInlineStart: `${position}%` }}
      >
        <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-700 shadow-md">
          <ChevronsLeftRight className="size-4" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={labels.hint}
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
