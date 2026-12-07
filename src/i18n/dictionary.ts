import type { ProjectKind, ProjectShotKey } from "@/types/portfolio";

/** Título em duas partes: a primeira em peso forte, a segunda em peso leve. */
export type SplitTitle = readonly [strong: string, light: string];

export interface Dictionary {
  nav: {
    projects: string;
    case: string;
    about: string;
    stack: string;
    contact: string;
    label: string;
    open: string;
    close: string;
    language: string;
    resume: string;
    search: string;
    searchSite: string;
    theme: string;
    sections: string;
  };
  skip: string;
  newTab: string;
  hero: {
    kicker: string;
    course: string;
    description: string;
    projects: string;
    contact: string;
    stageLabel: string;
    /** Nome da tabela na consulta SQL desenhada na camada de banco de dados. */
    sqlTable: string;
    dragHint: string;
    layers: readonly [database: string, api: string, ui: string];
    facts: { live: string; online: string; projects: string; count: string };
  };
  projects: {
    title: SplitTitle;
    filterLabel: string;
    filterAll: string;
    total: string;
    filtered: string;
    kinds: Record<ProjectKind, string>;
    website: string;
    repository: string;
    detail: {
      context: string;
      contribution: string;
      result: string;
      close: string;
      github: string;
      site: string;
    };
  };
  case: {
    lead: string;
    steps: Record<ProjectShotKey, { title: string; text: string }>;
    website: string;
    repository: string;
  };
  about: { pull: SplitTitle; focus: string };
  stack: { title: SplitTitle };
  beyond: { label: string; title: SplitTitle };
  contact: {
    title: SplitTitle;
    copyHint: string;
    copied: string;
    openMail: string;
    resume: string;
  };
  palette: {
    label: string;
    placeholder: string;
    goTo: string;
    actions: string;
    projects: string;
    copyEmail: string;
    openGithub: string;
    openLinkedin: string;
    toggleTheme: string;
    switchLanguage: string;
    empty: string;
    hintMove: string;
    hintOpen: string;
    hintClose: string;
  };
  footer: { hint: string; top: string };
  seo: { title: string; description: string };
}
