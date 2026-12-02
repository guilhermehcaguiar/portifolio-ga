"use client";

// Eventos de interface entre componentes que não compartilham uma árvore
// React próxima (navbar, paleta de comandos, aviso de cópia).
const OPEN_PALETTE = "ga:open-palette";
const TOAST = "ga:toast";

export function openPalette() {
  dispatchEvent(new Event(OPEN_PALETTE));
}

export function onOpenPalette(handler: () => void) {
  addEventListener(OPEN_PALETTE, handler);
  return () => removeEventListener(OPEN_PALETTE, handler);
}

export function showToast(message: string) {
  dispatchEvent(new CustomEvent<string>(TOAST, { detail: message }));
}

export function onToast(handler: (message: string) => void) {
  const listener = (event: Event) =>
    handler((event as CustomEvent<string>).detail);
  addEventListener(TOAST, listener);
  return () => removeEventListener(TOAST, listener);
}

/** Copia o texto e confirma com um aviso; sem a API, abre o app de e-mail. */
export async function copyEmail(email: string, confirmation: string) {
  try {
    await navigator.clipboard.writeText(email);
    showToast(confirmation);
  } catch {
    location.href = `mailto:${email}`;
  }
}
