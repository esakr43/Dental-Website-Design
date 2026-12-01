import type { CSSProperties } from "react";

export type RevealKind = "up" | "zoom" | "fade";

/**
 * Props that mark an element for the scroll reveal in public/motion.js.
 * `index` staggers siblings that enter the screen together.
 */
export function reveal(index = 0, kind: RevealKind = "up") {
  return {
    "data-reveal": kind,
    style: { "--reveal-delay": `${Math.min(index, 6) * 90}ms` } as CSSProperties,
  };
}
