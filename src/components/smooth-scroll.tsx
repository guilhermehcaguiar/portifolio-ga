"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

// Same feel as the Atend-Car site: inertial wheel scrolling and eased anchor jumps.
// Touch and keyboard scrolling stay native; reduced motion turns it off entirely.
const ANCHOR_DURATION = 1.3;

function anchorTarget(link: HTMLAnchorElement) {
  if (link.origin !== location.origin || link.pathname !== location.pathname)
    return null;
  if (link.hash.length < 2) return null;
  try {
    return document.querySelector<HTMLElement>(decodeURIComponent(link.hash));
  } catch {
    return null;
  }
}

export default function SmoothScroll() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const start = () => {
      if (lenis || motion.matches) return;
      lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        autoRaf: true,
        // The image dialog and the mobile menu scroll on their own.
        prevent: (node) => Boolean(node.closest?.("dialog, #mobile-menu")),
      });
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };

    const click = (event: MouseEvent) => {
      if (!lenis || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element | null)?.closest?.("a[href*='#']");
      // The skip link keeps its instant jump for keyboard users.
      if (!(link instanceof HTMLAnchorElement) || link.matches(".skip-link"))
        return;
      const target = anchorTarget(link);
      if (!target) return;
      event.preventDefault();
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top = target.getBoundingClientRect().top + scrollY - margin;
      lenis.scrollTo(Math.max(0, top), { duration: ANCHOR_DURATION });
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      // Native fragment navigation focuses a focusable target; keep that.
      if (target.hasAttribute("tabindex"))
        target.focus({ preventScroll: true });
    };

    const change = () => (motion.matches ? stop() : start());

    start();
    document.addEventListener("click", click);
    motion.addEventListener("change", change);
    return () => {
      document.removeEventListener("click", click);
      motion.removeEventListener("change", change);
      stop();
    };
  }, []);
  return null;
}
