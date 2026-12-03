"use client";

import { useEffect } from "react";

// Revelações ao rolar, só nos títulos ([data-words]: palavras sobem de uma
// máscara) e na linha do índice ([data-draw]). Blocos de texto nunca ficam
// escondidos. Sem JavaScript ou com movimento reduzido, tudo aparece direto.
const TARGETS = "[data-words], [data-draw]";

export default function MotionEnhancements() {
  useEffect(() => {
    const targets = [...document.querySelectorAll<HTMLElement>(TARGETS)];
    const show = (element: Element) => element.classList.add("is-in");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    // O foco por teclado nunca espera uma animação.
    const focus = (event: FocusEvent) => {
      const target = (event.target as Element | null)?.closest?.(TARGETS);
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
