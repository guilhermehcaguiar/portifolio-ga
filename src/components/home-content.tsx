import { email, getPortfolio, hero } from "@/data/portfolio";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { getResume } from "@/lib/resume";
import { getSectionMap } from "@/lib/section-links";
import BeyondTheCode from "./beyond-the-code";
import Contato from "./contato";
import Hero from "./hero/hero";
import CaseSection from "./projects/case-section";
import ProjectsSection from "./projects/projects-section";
import Sobre from "./sobre";
import Stack from "./stack";

export default function HomeContent({ locale }: { locale: Locale }) {
  const data = getPortfolio(locale);
  const dict = getDictionary(locale);
  const sections = getSectionMap(dict);
  const featured = data.projectIndex.find((project) => project.isFeatured);
  const inUse = data.projectIndex.find((project) => project.inUse);
  return (
    <>
      <Hero
        section={sections.inicio}
        dict={dict}
        name={{ first: hero.firstName, last: hero.lastName }}
        featured={featured}
        inUse={inUse}
        projectCount={data.projectIndex.length}
      />
      <ProjectsSection
        section={sections.projetos}
        projects={data.projectIndex}
        dict={dict}
      />
      {featured && (
        <CaseSection section={sections.case} project={featured} dict={dict} />
      )}
      <Sobre section={sections.sobre} about={data.about} dict={dict} />
      <Stack section={sections.stack} categories={data.stack} dict={dict} />
      <BeyondTheCode
        section={sections["beyond-the-code"]}
        interests={data.interests}
        dict={dict}
      />
      <Contato
        section={sections.contato}
        channels={data.channels}
        email={email}
        dict={dict}
        resume={getResume(locale)}
      />
    </>
  );
}
