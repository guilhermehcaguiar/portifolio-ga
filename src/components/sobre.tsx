import type { Dictionary } from "@/i18n/dictionary";
import type { SectionLink } from "@/lib/section-links";
import type { AboutData } from "@/types/portfolio";
import PageSection from "./page-section";
import { SectionIndex } from "./section-heading";
import styles from "./sobre.module.css";

interface SobreProps {
  section: SectionLink;
  about: AboutData;
  dict: Dictionary;
}

export default function Sobre({ section, about, dict }: SobreProps) {
  const [strong, light] = dict.about.pull;
  return (
    <PageSection
      section={section}
      className={`section sheet ${styles.aboutSection}`}
    >
      <div className={`wrap ${styles.about}`} data-leave>
        <SectionIndex section={section} />
        <h2 id={section.titleId} className={styles.aboutPull}>
          <b>{strong}</b> {light}
        </h2>
        <div className={styles.aboutText}>
          {about.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <div className={styles.aboutFocus}>
          <h3 className="mono muted">{dict.about.focus}</h3>
          <ul>
            {about.focusAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </div>
      </div>
    </PageSection>
  );
}
