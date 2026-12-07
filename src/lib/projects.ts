import type { Project, ProjectKind } from "@/types/portfolio";

/** Âncora do case em destaque na própria página. */
export const CASE_HREF = "#case";

/** Um Project pronto para exibir: destino, etiqueta e texto já no idioma. */
export interface ProjectEntry {
  key: string;
  name: string;
  type: string;
  technologies: string[];
  kind: ProjectKind;
  kindLabel: string;
  /** null quando não há site nem repositório: a linha não vira link. */
  href: string | null;
  /** Abre em nova aba (site ou repositório externo). */
  external: boolean;
  image?: string;
  imageAlt?: string;
  description: string | null;
  context?: string;
  contribution?: string;
  result?: string;
  repositoryUrl: string | null;
  deployUrl: string | null;
  /** Case em destaque: mantém a âncora em vez de abrir o cartão. */
  isFeatured: boolean;
}

/**
 * Para onde um Project leva: o case na página, o site publicado ou o
 * repositório, nessa ordem. Única fonte da regra (índice e paleta).
 */
export function projectDestination(
  project: Pick<Project, "isFeatured" | "deployUrl" | "repositoryUrl">,
): Pick<ProjectEntry, "href" | "external"> {
  if (project.isFeatured) return { href: CASE_HREF, external: false };
  const href = project.deployUrl ?? project.repositoryUrl;
  return { href, external: href !== null };
}

export function toProjectEntries(
  projects: Project[],
  kindLabels: Record<ProjectKind, string>,
): ProjectEntry[] {
  return projects.map((project) => ({
    key: project.key,
    name: project.name,
    type: project.type ?? "",
    technologies: project.technologies,
    kind: project.kind,
    kindLabel: kindLabels[project.kind],
    image: project.image,
    imageAlt: project.imageAlt,
    description: project.description,
    context: project.context,
    contribution: project.contribution,
    result: project.result,
    repositoryUrl: project.repositoryUrl,
    deployUrl: project.deployUrl,
    isFeatured: project.isFeatured === true,
    ...projectDestination(project),
  }));
}
