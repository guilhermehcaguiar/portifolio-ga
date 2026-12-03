import type { Dictionary } from "@/i18n/dictionary";

export type SectionId =
  | "inicio"
  | "projetos"
  | "case"
  | "sobre"
  | "stack"
  | "beyond-the-code"
  | "contato";

export interface SectionLink {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
  /** Id do título da seção (aria-labelledby). */
  titleId: `${SectionId}-title`;
  /** Numeração exibida ("01", "02"…); vazia na abertura. */
  number: string;
  /** Aparece nos links da barra de navegação (os demais ficam no trilho). */
  inNav: boolean;
}

/**
 * Registro das seções, na ordem da página: única fonte de id, rótulo e
 * numeração. Reordenar ou inserir uma seção é mudar só esta lista.
 */
const ORDER: [SectionId, (dict: Dictionary) => string, boolean][] = [
  ["inicio", (d) => d.footer.top, false],
  ["projetos", (d) => d.nav.projects, true],
  ["case", (d) => d.nav.case, true],
  ["sobre", (d) => d.nav.about, true],
  ["stack", (d) => d.nav.stack, true],
  ["beyond-the-code", (d) => d.beyond.label, false],
  ["contato", (d) => d.nav.contact, true],
];

export function getSections(dict: Dictionary): SectionLink[] {
  return ORDER.map(([id, label, inNav], index) => ({
    id,
    label: label(dict),
    href: `#${id}`,
    titleId: `${id}-title`,
    number: index === 0 ? "" : String(index).padStart(2, "0"),
    inNav,
  }));
}

export function getSectionMap(
  dict: Dictionary,
): Record<SectionId, SectionLink> {
  return Object.fromEntries(
    getSections(dict).map((section) => [section.id, section]),
  ) as Record<SectionId, SectionLink>;
}
