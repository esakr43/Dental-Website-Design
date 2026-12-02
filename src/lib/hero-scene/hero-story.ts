import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ToothScene } from "./tooth-scene";

/*
 * Drives the home hero: a sticky stage whose scroll progress whitens the 3D tooth and walks
 * through three text stages. Works on any markup with the data attributes below, so the Next.js
 * page and the offline preview share it.
 *
 *   [data-hero-story]      tall section (scroll distance)
 *   [data-stage="0|1|2"]   stacked text blocks
 *   [data-tooth-canvas]    WebGL canvas; [data-tooth-poster] still image shown until it's ready
 *   [data-chip]            floating labels that pop in mid-story
 *   [data-progress-fill]   progress bar; [data-scroll-hint] fades out once scrolling starts
 */

type IdleHandle = { cancel: () => void };

function whenIdle(callback: () => void): IdleHandle {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 1200 });
    return { cancel: () => window.cancelIdleCallback(id) };
  }
  const id = setTimeout(callback, 250);
  return { cancel: () => clearTimeout(id) };
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function initHeroStory(root: HTMLElement): () => void {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = root.querySelector<HTMLCanvasElement>("[data-tooth-canvas]");
  const lowPower = window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
  const state = { progress: 0 };
  let scene: ToothScene | null = null;
  let disposed = false;

  // Build the 3D scene after first paint; the poster image covers the wait (and any failure).
  const idle =
    canvas && supportsWebGL()
      ? whenIdle(async () => {
          try {
            const { ToothScene } = await import("./tooth-scene");
            if (disposed) return;
            scene = new ToothScene(canvas, { lowPower });
            if (reduceMotion) scene.renderStill(1);
            else {
              scene.setProgress(state.progress);
              scene.play();
            }
            root.setAttribute("data-scene-ready", "");
          } catch (error) {
            console.warn("Tooth scene unavailable, keeping the still image.", error);
          }
        })
      : null;

  gsap.registerPlugin(ScrollTrigger);
  // The tall scroll distance is CSS keyed on this attribute, so set it before measuring.
  if (!reduceMotion) root.setAttribute("data-story-active", "");
  const ctx = gsap.context(() => {
    if (reduceMotion) return;

    const timeline = gsap.timeline({
      defaults: { ease: "power2.out", duration: 1 },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => {
          state.progress = self.progress;
          scene?.setProgress(self.progress);
        },
      },
    });

    // Each message fully leaves before the next arrives, so the copy never overlaps.
    timeline
      .to("[data-scroll-hint]", { autoAlpha: 0, y: 12, duration: 0.4 }, 0)
      .to('[data-stage="0"]', { autoAlpha: 0, y: -30, duration: 0.55 }, 0.75)
      .fromTo('[data-stage="1"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.35)
      .fromTo(
        "[data-chip]",
        { autoAlpha: 0, scale: 0.6, y: 20 },
        { autoAlpha: 1, scale: 1, y: 0, stagger: 0.25, duration: 0.7, ease: "back.out(1.8)" },
        1.4,
      )
      .to('[data-stage="1"]', { autoAlpha: 0, y: -30, duration: 0.55 }, 2.5)
      .fromTo('[data-stage="2"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.1)
      .fromTo("[data-progress-fill]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 3.9 }, 0)
      .to({}, { duration: 0.5 }); // short hold on the final, white state before the page moves on
  }, root);

  return () => {
    disposed = true;
    idle?.cancel();
    ctx.revert();
    scene?.dispose();
    root.removeAttribute("data-story-active");
    root.removeAttribute("data-scene-ready");
  };
}
