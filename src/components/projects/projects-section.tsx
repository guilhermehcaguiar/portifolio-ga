import SectionHeading from "@/components/section-heading";
import { filterTechnologies } from "@/data/portfolio";
import type { Dictionary } from "@/i18n/dictionary";
import type { Project } from "@/types/portfolio";
import ProjectIndex, { type IndexEntry } from "./project-index";

interface ProjectsSectionProps {
  projects: Project[];
  dict: Dictionary;
}

/** Destino da linha: o case na página, o site publicado ou o repositório. */
function destination(project: Project) {
  if (project.isFeatured) return { href: "#case", external: false };
  const href = project.deployUrl ?? project.repositoryUrl;
  return { href, external: Boolean(href) };
}

export default function ProjectsSection({ projects, dict }: ProjectsSectionProps) {
  const entries: IndexEntry[] = projects.map((project) => ({
    key: project.key,
    name: project.name,
    type: project.type ?? "",
    technologies: project.technologies,
    kind: project.kind,
    kindLabel: dict.projects.kinds[project.kind],
    image: project.image,
    ...destination(project),
  }));

  return (
    <section
      id="projetos"
      className="section sheet"
      aria-labelledby="projetos-title"
      tabIndex={-1}
      data-sheet
    >
      <div className="wrap" data-leave>
        <SectionHeading
          id="projetos"
          index={1}
          label={dict.nav.projects}
          title={dict.projects.title}
        />
        <ProjectIndex
          entries={entries}
          filters={filterTechnologies}
          labels={{
            filter: dict.projects.filterLabel,
            all: dict.projects.filterAll,
            total: dict.projects.total,
            filtered: dict.projects.filtered,
            newTab: dict.newTab,
          }}
        />
      </div>
    </section>
  );
}
