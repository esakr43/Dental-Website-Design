"use client";

import { useEffect } from "react";
import { initSmoothScroll } from "@/lib/motion/smooth-scroll";

/** Mounts Lenis smooth scrolling once for the whole site. */
export function SmoothScroll() {
  useEffect(() => initSmoothScroll(), []);
  return null;
}
