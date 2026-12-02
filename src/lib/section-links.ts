import type { Dictionary } from "@/i18n/dictionary";

export interface SectionLink {
  id: string;
  label: string;
  href: `#${string}`;
  /** Aparece nos links da barra de navegação (os demais ficam no trilho). */
  inNav: boolean;
}

/** Ordem das seções da página; ids e âncoras iguais nos dois idiomas. */
export function getSections(dict: Dictionary): SectionLink[] {
  const sections: [string, string, boolean][] = [
    ["inicio", dict.footer.top, false],
    ["projetos", dict.nav.projects, true],
    ["case", dict.nav.case, true],
    ["sobre", dict.nav.about, true],
    ["stack", dict.nav.stack, true],
    ["beyond-the-code", dict.beyond.label, false],
    ["contato", dict.nav.contact, true],
  ];
  return sections.map(([id, label, inNav]) => ({
    id,
    label,
    href: `#${id}`,
    inNav,
  }));
}
