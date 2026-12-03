"use client";

import { useEffect } from "react";
import { onScrollFrame, requestScrollFrame } from "@/lib/scroll-frame";
import {
  heroProgress,
  leaveAmount,
  pageProgress,
  sheetEntered,
} from "@/lib/scroll-progress";

// Cenas ligadas à rolagem:
//  - a abertura (fixa) encolhe e esmaece enquanto Projetos desliza por cima;
//  - Projetos chega com cantos arredondados que se alinham ao topo;
//  - o conteúdo de cada seção recua levemente ao sair pelo topo;
//  - a barra de progresso da navbar acompanha a página.
// As escritas usam apenas transform/opacity e o raio de uma única seção.
const DESKTOP = "(min-width: 900px)";
const SHEET_RADIUS = 28;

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
    const sections = leaving.map((el) => el.closest("section") ?? el);

    const reset = () => {
      for (const element of [hero, ...leaving]) {
        element?.style.removeProperty("transform");
        element?.style.removeProperty("opacity");
      }
      sheet?.style.removeProperty("--sheet-radius");
    };

    const stop = onScrollFrame(
      () => ({
        sheetTop: sheet?.getBoundingClientRect().top ?? 0,
        bottoms: sections.map((el) => el.getBoundingClientRect().bottom),
      }),
      ({ sheetTop, bottoms }, { scrollY, viewport, maxScroll }) => {
        if (progress)
          progress.style.transform = `scaleX(${pageProgress(scrollY, maxScroll)})`;
        if (motion.matches) return;
        if (hero && desktop.matches) {
          const p = heroProgress(scrollY, viewport);
          hero.style.transform = `translate3d(0, ${-30 * p}px, 0) scale(${1 - 0.08 * p})`;
          hero.style.opacity = String(1 - 0.7 * p);
        }
        if (sheet) {
          const radius = SHEET_RADIUS * (1 - sheetEntered(sheetTop, viewport));
          sheet.style.setProperty("--sheet-radius", `${radius.toFixed(1)}px`);
        }
        leaving.forEach((element, i) => {
          const q = leaveAmount(bottoms[i], viewport);
          element.style.transform = q ? `scale(${1 - 0.05 * q})` : "";
          element.style.opacity = q ? String(1 - 0.6 * q) : "";
        });
      },
    );

    const change = () => {
      reset();
      requestScrollFrame();
    };
    motion.addEventListener("change", change);
    desktop.addEventListener("change", change);
    return () => {
      stop();
      motion.removeEventListener("change", change);
      desktop.removeEventListener("change", change);
      reset();
    };
  }, []);
  return null;
}
