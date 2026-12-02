import { gsap } from "gsap";

/*
 * Gold cursor: a small dot that tracks the pointer exactly and a thin ring that trails it,
 * growing over anything clickable. Elements with [data-magnetic] lean towards the pointer.
 * Desktop pointers only; skipped for touch and reduced motion. Returns a cleanup.
 */

const INTERACTIVE = "a, button, summary, label, [role='button'], input[type='range'], [data-cursor]";
const TEXT_FIELDS = "input:not([type='range']), textarea, select, [contenteditable='true']";

type Magnet = { x: gsap.QuickToFunc; y: gsap.QuickToFunc };

export function initCursor(): () => void {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer || reduceMotion) return () => {};

  const root = document.documentElement;
  const dot = document.createElement("div");
  const ring = document.createElement("div");
  dot.className = "cursor-dot";
  ring.className = "cursor-ring";
  dot.setAttribute("aria-hidden", "true");
  ring.setAttribute("aria-hidden", "true");
  document.body.append(dot, ring);
  root.classList.add("has-cursor");

  gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
  const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });

  const magnets = new WeakMap<HTMLElement, Magnet>();
  let activeMagnet: HTMLElement | null = null;

  const magnetFor = (el: HTMLElement): Magnet => {
    let magnet = magnets.get(el);
    if (!magnet) {
      magnet = {
        x: gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" }),
        y: gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" }),
      };
      magnets.set(el, magnet);
    }
    return magnet;
  };

  const release = (el: HTMLElement | null) => {
    if (!el) return;
    magnets.delete(el); // a fresh quickTo next time, after the spring-back below
    gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: true });
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    root.classList.add("cursor-visible");
    dotX(event.clientX);
    dotY(event.clientY);
    ringX(event.clientX);
    ringY(event.clientY);

    const target = event.target instanceof Element ? event.target : null;
    ring.classList.toggle("is-hover", Boolean(target?.closest(INTERACTIVE)));
    root.classList.toggle("cursor-text", Boolean(target?.closest(TEXT_FIELDS)));

    const magnetic = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
    if (magnetic !== activeMagnet) {
      release(activeMagnet);
      activeMagnet = magnetic;
    }
    if (magnetic) {
      const box = magnetic.getBoundingClientRect();
      const magnet = magnetFor(magnetic);
      magnet.x((event.clientX - (box.left + box.width / 2)) * 0.3);
      magnet.y((event.clientY - (box.top + box.height / 2)) * 0.4);
    }
  };
  const onDown = () => ring.classList.add("is-down");
  const onUp = () => ring.classList.remove("is-down");
  const onLeave = (event: MouseEvent) => {
    if (!event.relatedTarget) root.classList.remove("cursor-visible");
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  document.addEventListener("mouseout", onLeave);

  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    document.removeEventListener("mouseout", onLeave);
    release(activeMagnet);
    dot.remove();
    ring.remove();
    root.classList.remove("has-cursor", "cursor-visible", "cursor-text");
  };
}
