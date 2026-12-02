"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

// Rolagem com inércia na roda do mouse e âncoras suaves. Toque e teclado
// continuam nativos; movimento reduzido desliga tudo.
const ANCHOR_DURATION = 1.3;

let lenis: Lenis | null = null;

/** Rola até um elemento (respeitando scroll-margin-top) ou até um offset. */
export function scrollToTarget(target: HTMLElement | number) {
  const top =
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top +
        scrollY -
        (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
  if (lenis) lenis.scrollTo(Math.max(0, top), { duration: ANCHOR_DURATION });
  else scrollTo({ top: Math.max(0, top) });
}

/** Leva o foco ao destino de uma âncora, como a navegação nativa faz. */
export function focusSection(target: HTMLElement) {
  if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
}

export function stopScroll() {
  lenis?.stop();
}

export function startScroll() {
  lenis?.start();
}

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

    const start = () => {
      if (lenis || motion.matches) return;
      lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        autoRaf: true,
        // A paleta e o menu móvel rolam por conta própria.
        prevent: (node) => Boolean(node.closest?.("dialog, #mobile-menu")),
      });
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };

    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element | null)?.closest?.("a[href*='#']");
      // O skip-link mantém o salto instantâneo para quem usa teclado.
      if (!(link instanceof HTMLAnchorElement) || link.matches(".skip-link"))
        return;
      const target = anchorTarget(link);
      if (!target) return;
      event.preventDefault();
      scrollToTarget(target);
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      focusSection(target);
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
