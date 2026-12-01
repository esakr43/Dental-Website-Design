import { Camera, MapPin, PlayCircle } from "lucide-react";
import { cn } from "@/lib/cn";

const icons = { photo: Camera, map: MapPin, video: PlayCircle };

/**
 * Stand-in for real photos during the design phase. Deliberately looks like a placeholder
 * so nobody mistakes it for final imagery.
 */
export function MediaPlaceholder({
  label,
  kind = "photo",
  className,
  tone = "brand",
}: {
  label: string;
  kind?: keyof typeof icons;
  className?: string;
  tone?: "brand" | "warm";
}) {
  const Icon = icons[kind];
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-dashed",
        tone === "brand"
          ? "border-brand-300 bg-linear-to-br from-brand-50 to-brand-100"
          : "border-gold-300 bg-linear-to-br from-[#fbf7ef] to-gold-200/60",
        className,
      )}
    >
      <div aria-hidden className="absolute inset-0 bg-dots opacity-60" />
      <div className="relative flex flex-col items-center gap-2 px-4 text-center">
        <span
          className={cn(
            "flex size-11 items-center justify-center rounded-full bg-white/80 shadow-sm",
            tone === "brand" ? "text-brand-600" : "text-gold-700",
          )}
        >
          <Icon aria-hidden className="size-5" strokeWidth={1.75} />
        </span>
        <span className={cn("text-sm font-medium", tone === "brand" ? "text-brand-800" : "text-gold-700")}>
          {label}
        </span>
      </div>
    </div>
  );
}
