/** Taxa de quadros de referência dos fatores de suavização. */
export const REFERENCE_FPS = 60;

/**
 * Aproxima `current` de `target`. `perFrame` é a fração percorrida por quadro
 * a 60 fps; o resultado é corrigido pelo tempo real (`dt`, em segundos), então
 * o movimento tem a mesma velocidade em telas de 60, 120 ou 144 Hz.
 */
export function damp(
  current: number,
  target: number,
  perFrame: number,
  dt: number,
): number {
  const factor = 1 - Math.pow(1 - perFrame, dt * REFERENCE_FPS);
  return current + (target - current) * factor;
}

/** Limita o intervalo entre quadros (aba em segundo plano, travadas). */
export function frameDelta(previous: number, now: number, max = 0.1): number {
  return Math.min(max, Math.max(0, (now - previous) / 1000));
}
