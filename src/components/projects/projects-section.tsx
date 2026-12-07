import PageSection from "@/components/page-section";
import SectionHeading from "@/components/section-heading";
import { filterTechnologies } from "@/data/portfolio";
import type { Dictionary } from "@/i18n/dictionary";
import { toProjectEntries } from "@/lib/projects";
import type { SectionLink } from "@/lib/section-links";
import type { Project } from "@/types/portfolio";
import ProjectIndex from "./project-index";

interface ProjectsSectionProps {
  section: SectionLink;
  projects: Project[];
  dict: Dictionary;
}

export default function ProjectsSection({
  section,
  projects,
  dict,
}: ProjectsSectionProps) {
  const entries = toProjectEntries(projects, dict.projects.kinds);

  return (
    <PageSection
      section={section}
      className="section sheet"
      data={{ "data-sheet": true }}
    >
      <div className="wrap" data-leave>
        <SectionHeading section={section} title={dict.projects.title} />
        <ProjectIndex
          entries={entries}
          filters={filterTechnologies}
          labels={{
            filter: dict.projects.filterLabel,
            all: dict.projects.filterAll,
            total: dict.projects.total,
            filtered: dict.projects.filtered,
            newTab: dict.newTab,
            detail: dict.projects.detail,
          }}
        />
      </div>
    </PageSection>
  );
}
