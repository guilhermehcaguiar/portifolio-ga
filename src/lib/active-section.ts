"use client";

import { useSyncExternalStore } from "react";

// Uma única escuta de rolagem para toda a página: a navbar e o trilho de
// seções leem o mesmo valor, sem cada componente medir o DOM por conta própria.
const ACTIVATION_LINE = 0.45; // fração da altura da janela

let active: string | null = null;
let frame = 0;
const listeners = new Set<() => void>();

function measure() {
  frame = 0;
  const sections = document.querySelectorAll<HTMLElement>("main > section[id]");
  const line = innerHeight * ACTIVATION_LINE;
  let next: string | null = null;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= line) next = section.id;
  }
  // No fim da página a última seção pode não alcançar a linha.
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
    next = sections[sections.length - 1]?.id ?? next;
  if (next === "inicio") next = null;
  if (next !== active) {
    active = next;
    listeners.forEach((listener) => listener());
  }
}

const schedule = () => {
  if (!frame) frame = requestAnimationFrame(measure);
};

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    schedule();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

/** Id da seção que está na tela, ou `null` na abertura. */
export function useActiveSection(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => active,
    () => null,
  );
}
