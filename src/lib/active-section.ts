"use client";

import { useSyncExternalStore } from "react";
import { onScrollFrame } from "./scroll-frame";
import { activeSection } from "./scroll-progress";

// A navbar e o trilho leem a mesma seção ativa, calculada no quadro de
// rolagem compartilhado.
let active: string | null = null;
const listeners = new Set<() => void>();
let stop: (() => void) | null = null;

function measure() {
  const sections = [
    ...document.querySelectorAll<HTMLElement>("main > section[id]"),
  ].map((section) => ({
    id: section.id,
    top: section.getBoundingClientRect().top,
  }));
  const atBottom =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  return activeSection(sections, innerHeight, atBottom);
}

function publish(next: string | null) {
  if (next === active) return;
  active = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  stop ??= onScrollFrame(measure, publish);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stop?.();
    stop = null;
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
