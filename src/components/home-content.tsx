import { email, getPortfolio, hero } from "@/data/portfolio";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { getResume } from "@/lib/resume";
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
  const featured = data.projectIndex.find((project) => project.isFeatured);
  const inUse = data.projectIndex.find(
    (project) => project.key === "autoshop-payables",
  );
  return (
    <>
      <Hero
        dict={dict}
        name={{ first: hero.firstName, last: hero.lastName }}
        featured={featured}
        inUse={inUse}
        projectCount={data.projectIndex.length}
        sqlTable={locale === "en" ? "projects" : "projetos"}
      />
      <ProjectsSection projects={data.projectIndex} dict={dict} />
      {featured && <CaseSection project={featured} dict={dict} />}
      <Sobre about={data.about} dict={dict} />
      <Stack categories={data.stack} dict={dict} />
      <BeyondTheCode interests={data.interests} dict={dict} />
      <Contato
        channels={data.channels}
        email={email}
        dict={dict}
        resume={getResume(locale)}
      />
    </>
  );
}
