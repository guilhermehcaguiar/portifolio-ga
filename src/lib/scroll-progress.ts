// Cálculos puros das cenas ligadas à rolagem (testados em scroll-progress.test).
// Recebem medidas já lidas; nenhum acesso ao DOM.

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 0 com a abertura inteira na tela, 1 quando ela foi coberta. */
export const heroProgress = (scrollY: number, viewport: number) =>
  viewport > 0 ? clamp01(scrollY / viewport) : 0;

/** Progresso da página inteira (barra da navbar). */
export const pageProgress = (scrollY: number, maxScroll: number) =>
  maxScroll > 0 ? clamp01(scrollY / maxScroll) : 0;

/** 0 com a folha abaixo da tela, 1 quando ela alcança o topo. */
export const sheetEntered = (top: number, viewport: number) =>
  viewport > 0 ? clamp01(1 - top / viewport) : 1;

/** Quanto uma seção já saiu pelo topo (0 a 1), pela posição da sua base. */
export const leaveAmount = (bottom: number, viewport: number) =>
  viewport > 0 ? clamp01(1 - (bottom / viewport) * 1.4) : 0;

/** Progresso dentro de uma seção presa (case): 0 no início, 1 no fim. */
export function pinnedProgress(top: number, height: number, viewport: number) {
  const length = height - viewport;
  return length > 0 ? clamp01(-top / length) : 0;
}

/** Etapa atual e preenchimento de cada etapa para um progresso. */
export function stepsFor(progress: number, count: number) {
  const scaled = progress * count;
  return {
    current: Math.min(count - 1, Math.floor(scaled)),
    fills: Array.from({ length: count }, (_, i) => clamp01(scaled - i)),
  };
}

/** Linha (fração da altura da janela) que define a seção ativa. */
export const ACTIVATION_LINE = 0.45;

/**
 * Seção ativa: a última cujo topo passou da linha de ativação; no fim da
 * página, a última seção. A abertura (`ignore`) conta como nenhuma.
 */
export function activeSection(
  sections: { id: string; top: number }[],
  viewport: number,
  atBottom: boolean,
  ignore = "inicio",
): string | null {
  const line = viewport * ACTIVATION_LINE;
  let active: string | null = null;
  for (const section of sections) if (section.top <= line) active = section.id;
  if (atBottom && sections.length) active = sections[sections.length - 1].id;
  return active === ignore ? null : active;
}
