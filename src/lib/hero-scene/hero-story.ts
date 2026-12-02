import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type { HeroScene } from "./ortho-scene";

/*
 * Drives the home hero: a sticky stage whose scroll progress plays the 3D orthodontic story
 * (crooked teeth, braces, alignment, closed bite) and walks through four text stages. Works on any
 * markup with the data attributes below, so the Next.js page and the offline preview share it.
 *
 *   [data-hero-story]      tall section (scroll distance)
 *   [data-stage="0..3"]    stacked text blocks, one per step of the orthodontic story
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
  let scene: HeroScene | null = null;
  let disposed = false;

  // Build the 3D scene after first paint; the poster image covers the wait (and any failure).
  const idle =
    canvas && supportsWebGL()
      ? whenIdle(async () => {
          try {
            const { OrthoScene } = await import("./ortho-scene");
            const created = await OrthoScene.create(canvas, { lowPower });
            if (disposed) {
              created.dispose();
              return;
            }
            scene = created;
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

  gsap.registerPlugin(ScrollTrigger, SplitText);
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

    // Timeline units map to tenths of the scroll distance and line up with the 3D phases:
    // crooked (0-1.3), braces on (1.3-4.2), teeth move (4.4-7.7), braces off and bite closes (7.6-10).
    // Each message fully leaves before the next arrives, so the copy never overlaps.
    const out = { autoAlpha: 0, y: -30, duration: 0.4 };
    // Stage titles rise word by word out of a mask (words only, so Arabic letters stay joined).
    const stageIn = (stage: number, at: number) => {
      const block = `[data-stage="${stage}"]`;
      const title = root.querySelector(`${block} h2`);
      timeline.fromTo(block, { autoAlpha: 0, y: 0 }, { autoAlpha: 1, duration: 0.25 }, at);
      if (title) {
        const { words } = SplitText.create(title, { type: "words", wordsClass: "split-word", mask: "words" });
        timeline.from(words, { yPercent: 115, stagger: 0.06, duration: 0.55, ease: "power3.out" }, at);
      }
      timeline.from(`${block} p`, { autoAlpha: 0, y: 16, stagger: 0.1, duration: 0.4 }, at + 0.15);
    };
    timeline
      .to("[data-scroll-hint]", { autoAlpha: 0, y: 12, duration: 0.4 }, 0)
      .to('[data-stage="0"]', out, 1.1)
      .fromTo(
        "[data-chip]",
        { autoAlpha: 0, scale: 0.6, y: 20 },
        { autoAlpha: 1, scale: 1, y: 0, stagger: 0.35, duration: 0.7, ease: "back.out(1.8)" },
        1.8,
      )
      .to('[data-stage="1"]', out, 3.9)
      .to('[data-stage="2"]', out, 7.3)
      .fromTo("[data-progress-fill]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 10 }, 0);
    stageIn(1, 1.6);
    stageIn(2, 4.4);
    stageIn(3, 7.8);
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
