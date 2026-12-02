"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { initCursor } from "@/lib/motion/cursor";
import { initSmoothScroll } from "@/lib/motion/smooth-scroll";
import { initTextReveal } from "@/lib/motion/text-reveal";

/**
 * Site-wide motion: smooth scrolling and the gold cursor once, word reveals per page
 * (they are re-applied after client-side navigation). Renders nothing.
 */
export function MotionRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    const stopScroll = initSmoothScroll();
    const stopCursor = initCursor();
    return () => {
      stopCursor();
      stopScroll();
    };
  }, []);

  useEffect(() => initTextReveal(), [pathname]);

  return null;
}
