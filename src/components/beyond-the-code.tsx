import type { Dictionary } from "@/i18n/dictionary";
import type { SectionLink } from "@/lib/section-links";
import type { BeyondInterest } from "@/types/portfolio";
import PageSection from "./page-section";
import SectionHeading from "./section-heading";
import styles from "./beyond-the-code.module.css";

interface BeyondTheCodeProps {
  section: SectionLink;
  dict: Dictionary;
  interests: BeyondInterest[];
}

export default function BeyondTheCode({
  section,
  dict,
  interests,
}: BeyondTheCodeProps) {
  return (
    <PageSection section={section} className="section sheet">
      <div className="wrap" data-leave>
        <SectionHeading section={section} title={dict.beyond.title} />
        <div className={styles.beyondGrid}>
          {interests.map((interest) => (
            <article key={interest.key} className={styles.beyondItem}>
              <h3>{interest.title}</h3>
              {interest.description && <p>{interest.description}</p>}
            </article>
          ))}
        </div>
      </div>
    </PageSection>
  );
}
