import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/*
 * Word-by-word text reveals with GSAP SplitText (words only, so Arabic letters stay joined).
 *   [data-split="words"]  headings: each word rises out of a mask
 *   [data-split="fade"]   lead paragraphs: words fade in quickly in reading order
 * Runs once per element when it scrolls into view. Skipped for reduced motion. Returns a cleanup
 * that restores the original markup.
 */
export function initTextReveal(scope: ParentNode = document): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const ctx = gsap.context(() => {});
  let cancelled = false;

  // Split after the display fonts load so word widths are final.
  void document.fonts.ready.then(() => {
    if (cancelled) return;
    ctx.add(() => {
      scope.querySelectorAll<HTMLElement>("[data-split]").forEach((element) => {
        const fade = element.dataset.split === "fade";
        const split = SplitText.create(element, {
          type: "words",
          wordsClass: "split-word",
          mask: fade ? undefined : "words",
          aria: "auto",
        });
        const scrollTrigger = { trigger: element, start: "top 88%", once: true };
        if (fade) {
          gsap.from(split.words, {
            opacity: 0,
            y: 8,
            duration: 0.6,
            stagger: 0.025,
            ease: "power2.out",
            scrollTrigger,
          });
        } else {
          gsap.from(split.words, {
            yPercent: 115,
            duration: 0.95,
            stagger: 0.07,
            ease: "power4.out",
            scrollTrigger,
          });
        }
      });
    });
  });

  return () => {
    cancelled = true;
    ctx.revert();
  };
}
