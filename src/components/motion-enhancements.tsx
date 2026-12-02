"use client";

import { useEffect } from "react";

// Scroll reveal ported from the Atend-Car site: [data-words] headings rise word
// by word from a mask, [data-fade] blocks fade up with a sibling stagger.
// Content is hidden only under html.js, so it stays visible without JavaScript,
// and reduced motion shows everything at once.
export default function MotionEnhancements() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fades = [...document.querySelectorAll<HTMLElement>("[data-fade]")];
    for (const element of fades) {
      const siblings = [...(element.parentElement?.children ?? [])].filter(
        (sibling) => sibling.hasAttribute("data-fade"),
      );
      const index = siblings.indexOf(element);
      if (index > 0)
        element.style.setProperty("--d", `${Math.min(index, 6) * 90}ms`);
    }
    const targets = [
      ...document.querySelectorAll<HTMLElement>("[data-words], [data-fade], [data-draw]"),
    ];
    const show = (element: Element) => element.classList.add("is-in");
    if (reduce || !("IntersectionObserver" in window)) {
      targets.forEach(show);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    targets.forEach((element) => observer.observe(element));
    // Keyboard focus never waits for an animation.
    const focus = (event: FocusEvent) => {
      const target = (event.target as Element | null)?.closest?.(
        "[data-fade], [data-words]",
      );
      if (target) show(target);
    };
    document.addEventListener("focusin", focus);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", focus);
    };
  }, []);
  return null;
}
