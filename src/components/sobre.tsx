import type { Dictionary } from "@/i18n/dictionary";
import type { AboutData } from "@/types/portfolio";

interface SobreProps {
  about: AboutData;
  dict: Dictionary;
}

export default function Sobre({ about, dict }: SobreProps) {
  const [strong, light] = dict.about.pull;
  return (
    <section
      id="sobre"
      className="section sheet"
      aria-labelledby="sobre-title"
      tabIndex={-1}
    >
      <div className="wrap about" data-leave>
        <p className="section-index mono" aria-hidden="true">
          03 / {dict.about.label}
        </p>
        <h2 id="sobre-title" className="about-pull">
          <b>{strong}</b> {light}
        </h2>
        <div className="about-text">
          {about.paragraphs.map((paragraph, index) => (
            <p key={index} data-fade>
              {paragraph}
            </p>
          ))}
        </div>
        <div className="about-focus">
          <h3 className="mono muted">{dict.about.focus}</h3>
          <ul>
            {about.focusAreas.map((area, index) => (
              <li key={area}>
                <span className="mono" aria-hidden="true">
                  {String.fromCharCode(97 + index)}
                </span>
                {area}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
