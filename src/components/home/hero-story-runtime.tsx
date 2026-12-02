"use client";

import { useEffect, useRef } from "react";
import { initHeroStory } from "@/lib/hero-scene/hero-story";

/**
 * Brings the server-rendered hero to life: finds the enclosing [data-hero-story] section and
 * hands it to the framework-agnostic controller (GSAP + the 3D tooth). Renders nothing visible.
 */
export function HeroStoryRuntime() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = marker.current?.closest<HTMLElement>("[data-hero-story]");
    if (!root) return;
    return initHeroStory(root);
  }, []);

  return <span ref={marker} hidden />;
}
