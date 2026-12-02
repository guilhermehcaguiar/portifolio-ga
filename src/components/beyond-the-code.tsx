import type { Dictionary } from "@/i18n/dictionary";
import type { BeyondInterest } from "@/types/portfolio";
import SectionHeading from "./section-heading";

interface BeyondTheCodeProps {
  dict: Dictionary;
  interests: BeyondInterest[];
}

export default function BeyondTheCode({ dict, interests }: BeyondTheCodeProps) {
  return (
    <section
      id="beyond-the-code"
      className="section sheet"
      aria-labelledby="beyond-the-code-title"
      tabIndex={-1}
    >
      <div className="wrap" data-leave>
        <SectionHeading
          id="beyond-the-code"
          index={5}
          label={dict.beyond.label}
          title={dict.beyond.title}
        />
        <div className="beyond-grid">
          {interests.map((interest, index) => (
            <article key={interest.key} className="beyond-item" data-fade>
              <span className="mono muted" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{interest.title}</h3>
              {interest.description && <p>{interest.description}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
