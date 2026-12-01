/*
 * Gemstones Dentistry motion runtime (no dependencies).
 * - Reveals [data-reveal] elements once they scroll into view by setting data-inview.
 * - Counts [data-count-to] numbers up from 0 when they appear (shown via CSS ::after).
 * Everything is driven by data attributes React never renders, so hydration is untouched.
 * Without this script, or with reduced motion, all content simply shows in its final state.
 */
(function () {
  var root = document.documentElement;
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function countUp(el) {
    var target = Number(el.getAttribute("data-count-to"));
    if (!target) return;
    var start = null;
    var duration = 1600;
    function step(time) {
      if (start === null) start = time;
      var progress = Math.min((time - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.setAttribute("data-current", String(Math.round(target * eased)));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.setAttribute("data-inview", "");
        if (el.hasAttribute("data-count-to")) countUp(el);
        observer.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );

  function scan() {
    var items = document.querySelectorAll("[data-reveal]:not([data-inview]), [data-count-to]:not([data-inview])");
    items.forEach(function (el) {
      if (el.hasAttribute("data-count-to") && !el.hasAttribute("data-current")) el.setAttribute("data-current", "0");
      observer.observe(el);
    });
  }

  scan();
  root.setAttribute("data-motion", "ready");
  // Client-side navigation swaps page content; pick up new elements as they arrive.
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
