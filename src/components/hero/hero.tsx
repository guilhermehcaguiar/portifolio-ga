import type { Dictionary } from "@/i18n/dictionary";
import type { SectionLink } from "@/lib/section-links";
import type { Project } from "@/types/portfolio";
import { format } from "@/lib/format";
import HeroStage from "./hero-stage";
import styles from "./hero.module.css";

interface HeroProps {
  section: SectionLink;
  dict: Dictionary;
  name: { first: string; last: string };
  featured?: Project;
  inUse?: Project;
  projectCount: number;
}

const hostOf = (url: string | null | undefined) =>
  url ? new URL(url).host : null;

export default function Hero({
  section,
  dict,
  name,
  featured,
  inUse,
  projectCount,
}: HeroProps) {
  const { hero } = dict;
  const online = hostOf(featured?.deployUrl);
  return (
    <section
      id={section.id}
      className={styles.hero}
      aria-labelledby={section.titleId}
    >
      <div className={`wrap ${styles.heroContent}`} data-hero-content>
        <div className={`${styles.heroTop} ${styles.enter}`}>
          <span className={`${styles.heroStatus} mono`}>
            <span className={styles.pulse} aria-hidden="true" />
            {hero.kicker}
          </span>
          <span className="mono muted">{hero.course}</span>
        </div>

        <div className={styles.heroMain}>
          <div>
            <h1 id={section.titleId} className={styles.heroName}>
              <span>
                <i>{name.first}</i>
              </span>{" "}
              <span>
                <i className="light">
                  {name.last}
                  <span className="dot" aria-hidden="true">
                    .
                  </span>
                </i>
              </span>
            </h1>
            <p
              className={`${styles.heroLead} ${styles.enter} ${styles.enter1}`}
            >
              {hero.description}
            </p>
            <div className={`actions ${styles.enter} ${styles.enter2}`}>
              <a className="btn btn-primary" href="#projetos">
                {hero.projects}{" "}
                <span className="arrow" aria-hidden="true">
                  ↘
                </span>
              </a>
              <a className="btn btn-ghost" href="#contato">
                {hero.contact}{" "}
                <span className="arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>
          <div className={`${styles.enter} ${styles.enter3}`}>
            <HeroStage
              label={hero.stageLabel}
              dragHint={hero.dragHint}
              layers={hero.layers}
              sceneLabels={{
                database: hero.layers[0],
                api: hero.layers[1],
                ui: hero.layers[2],
                table: hero.sqlTable,
                rows: format(hero.facts.count, { n: projectCount }),
              }}
            />
          </div>
        </div>

        <dl className={`${styles.heroFacts} ${styles.enter} ${styles.enter3}`}>
          {inUse && (
            <div>
              <dt>{hero.facts.live}</dt>
              <dd>{inUse.name}</dd>
            </div>
          )}
          {online && (
            <div>
              <dt>{hero.facts.online}</dt>
              <dd>{online}</dd>
            </div>
          )}
          <div>
            <dt>{hero.facts.projects}</dt>
            <dd>{format(hero.facts.count, { n: projectCount })}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
