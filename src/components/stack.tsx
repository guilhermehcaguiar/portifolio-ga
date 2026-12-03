import type { Dictionary } from "@/i18n/dictionary";
import type { SectionLink } from "@/lib/section-links";
import type { StackCategory } from "@/types/portfolio";
import PageSection from "./page-section";
import SectionHeading from "./section-heading";
import styles from "./stack.module.css";

interface StackProps {
  section: SectionLink;
  categories: StackCategory[];
  dict: Dictionary;
}

export default function Stack({ section, categories, dict }: StackProps) {
  return (
    <PageSection section={section} className="section sheet">
      <div className="wrap" data-leave>
        <SectionHeading section={section} title={dict.stack.title} />
        <div className={styles.stackGrid}>
          {categories.map((category) => (
            <div key={category.key} className={styles.stackGroup}>
              <h3 className="mono muted">{category.title}</h3>
              <ul data-exploring={category.key === "explorando" || undefined}>
                {category.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </PageSection>
  );
}
