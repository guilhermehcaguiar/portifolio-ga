import type { Dictionary } from "@/i18n/dictionary";
import type { Project } from "@/types/portfolio";
import { format } from "@/lib/format";
import HeroStage from "./hero-stage";

interface HeroProps {
  dict: Dictionary;
  name: { first: string; last: string };
  featured?: Project;
  inUse?: Project;
  projectCount: number;
  sqlTable: string;
}

const hostOf = (url: string | null | undefined) =>
  url ? new URL(url).host : null;

export default function Hero({
  dict,
  name,
  featured,
  inUse,
  projectCount,
  sqlTable,
}: HeroProps) {
  const { hero } = dict;
  const online = hostOf(featured?.deployUrl);
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className="wrap hero-content" data-hero-content>
        <div className="hero-top enter">
          <span className="hero-status mono">
            <span className="pulse" aria-hidden="true" />
            {hero.kicker}
          </span>
          <span className="mono muted">{hero.course}</span>
        </div>

        <div className="hero-main">
          <div>
            <h1 id="hero-title" className="hero-name">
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
            <p className="hero-lead enter enter-1">{hero.description}</p>
            <div className="actions enter enter-2">
              <a className="btn btn-primary" href="#projetos">
                {hero.projects} <span className="arrow" aria-hidden="true">↘</span>
              </a>
              <a className="btn btn-ghost" href="#contato">
                {hero.contact} <span className="arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className="enter enter-3">
            <HeroStage
              label={hero.stageLabel}
              dragHint={hero.dragHint}
              layers={hero.layers}
              sceneLabels={{
                database: hero.layers[0],
                api: hero.layers[1],
                ui: hero.layers[2],
                table: sqlTable,
                rows: format(hero.facts.count, { n: projectCount }),
              }}
            />
          </div>
        </div>

        <dl className="hero-facts enter enter-3">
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
