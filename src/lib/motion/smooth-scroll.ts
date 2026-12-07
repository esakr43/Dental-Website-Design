import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Smooth wheel scrolling (Lenis) kept in sync with GSAP ScrollTrigger.
 * Touch scrolling stays native. Skipped entirely for reduced motion. Returns a cleanup.
 */
export function initSmoothScroll(): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  gsap.registerPlugin(ScrollTrigger);
  // Section links glide to their target; the room for the sticky header comes from the
  // sections' scroll-margin-top (globals.css).
  const lenis = new Lenis({ lerp: 0.09, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);

  // Panels opened over the page ("learn more", privacy) pause the page scroll behind them.
  const root = document.documentElement;
  const panels = new MutationObserver(() => {
    if (root.classList.contains("dialog-open")) lenis.stop();
    else lenis.start();
  });
  panels.observe(root, { attributes: true, attributeFilter: ["class"] });
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    panels.disconnect();
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}
