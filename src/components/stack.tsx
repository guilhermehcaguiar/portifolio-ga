import type { Dictionary } from "@/i18n/dictionary";
import type { StackCategory } from "@/types/portfolio";
import SectionHeading from "./section-heading";

interface StackProps {
  categories: StackCategory[];
  dict: Dictionary;
}

export default function Stack({ categories, dict }: StackProps) {
  return (
    <section
      id="stack"
      className="section sheet"
      aria-labelledby="stack-title"
      tabIndex={-1}
    >
      <div className="wrap" data-leave>
        <SectionHeading
          id="stack"
          index={4}
          label={dict.stack.label}
          title={dict.stack.title}
        />
        <div className="stack-grid">
          {categories.map((category) => (
            <div key={category.key} className="stack-group" data-fade>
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
    </section>
  );
}
