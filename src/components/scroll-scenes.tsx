"use client";

import { useEffect } from "react";

// Efeitos ligados à rolagem, em um único requestAnimationFrame por quadro:
//  - a abertura (fixa) encolhe e esmaece enquanto Projetos desliza por cima;
//  - Projetos chega com cantos arredondados que se alinham ao topo;
//  - o conteúdo de cada seção recua levemente ao sair pelo topo;
//  - a barra de progresso da navbar acompanha a página.
// Todas as leituras de layout acontecem antes das escritas, e as escritas
// usam apenas transform/opacity (compostas na GPU) e uma variável CSS.
const DESKTOP = "(min-width: 900px)";
const SHEET_RADIUS = 28;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function ScrollScenes() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia(DESKTOP);
    const hero = document.querySelector<HTMLElement>("[data-hero-content]");
    const sheet = document.querySelector<HTMLElement>("[data-sheet]");
    const progress = document.querySelector<HTMLElement>(
      "[data-scroll-progress]",
    );
    const leaving = [...document.querySelectorAll<HTMLElement>("[data-leave]")];
    let frame = 0;

    const reset = () => {
      for (const element of [hero, ...leaving]) {
        element?.style.removeProperty("transform");
        element?.style.removeProperty("opacity");
      }
      sheet?.style.removeProperty("--sheet-radius");
    };

    const update = () => {
      frame = 0;
      const viewport = innerHeight;
      const y = scrollY;
      const max = document.documentElement.scrollHeight - viewport;
      const animate = !motion.matches;
      // Leituras.
      const sheetTop = sheet?.getBoundingClientRect().top ?? 0;
      const bottoms = leaving.map(
        (element) =>
          (element.closest("section") ?? element).getBoundingClientRect()
            .bottom,
      );
      // Escritas.
      if (progress)
        progress.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
      if (!animate) return;
      if (hero && desktop.matches) {
        const p = clamp(y / viewport);
        hero.style.transform = `translate3d(0, ${-30 * p}px, 0) scale(${1 - 0.08 * p})`;
        hero.style.opacity = String(1 - 0.7 * p);
      }
      if (sheet) {
        const entered = clamp(1 - sheetTop / viewport);
        sheet.style.setProperty(
          "--sheet-radius",
          `${(SHEET_RADIUS * (1 - entered)).toFixed(1)}px`,
        );
      }
      leaving.forEach((element, index) => {
        const q = clamp(1 - (bottoms[index] / viewport) * 1.4);
        element.style.transform = q ? `scale(${1 - 0.05 * q})` : "";
        element.style.opacity = q ? String(1 - 0.6 * q) : "";
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const change = () => {
      reset();
      schedule();
    };

    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    motion.addEventListener("change", change);
    desktop.addEventListener("change", change);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      motion.removeEventListener("change", change);
      desktop.removeEventListener("change", change);
      reset();
    };
  }, []);
  return null;
}
