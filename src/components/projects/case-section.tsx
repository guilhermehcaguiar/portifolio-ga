import SectionHeading from "@/components/section-heading";
import type { Dictionary } from "@/i18n/dictionary";
import type { Project } from "@/types/portfolio";
import CaseStudy from "./case-study";

interface CaseSectionProps {
  project: Project;
  dict: Dictionary;
}

export default function CaseSection({ project, dict }: CaseSectionProps) {
  const { case: copy, newTab } = dict;
  const steps = (project.gallery ?? []).map((shot) => ({
    key: shot.key,
    src: shot.src,
    title: copy.steps[shot.key].title,
    text: copy.steps[shot.key].text,
    alt: `${project.name}: ${copy.steps[shot.key].title}`,
  }));
  if (!project.deployUrl || steps.length === 0) return null;

  return (
    <section
      id="case"
      className="story sheet"
      aria-labelledby="case-title"
      tabIndex={-1}
    >
      <CaseStudy
        steps={steps}
        url={project.deployUrl}
        stack={project.technologies.join(" · ")}
        heading={
          <SectionHeading
            id="case"
            index={2}
            label={copy.label}
            title={[project.name]}
            suffix={
              <span className="dot" aria-hidden="true">
                .
              </span>
            }
          />
        }
        intro={<p className="case-lead">{copy.lead}</p>}
        actions={
          <div className="actions case-actions">
            <a
              className="btn btn-primary"
              href={project.deployUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.website}
              <span className="sr-only">{newTab}</span>
              <span className="arrow" aria-hidden="true">↗</span>
            </a>
            {project.repositoryUrl && (
              <a
                className="btn btn-ghost"
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.repository}
                <span className="sr-only">{newTab}</span>
                <span className="arrow" aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        }
      />
    </section>
  );
}
