import type { CSSProperties } from "react";

interface SectionHeadingProps {
  id: string;
  title: string;
  lede?: string;
}

// Headings rise word by word from a mask (Atend-Car pattern). Words are split
// on the server, so the accessible name stays the same text.
export function RevealWords({ text }: { text: string }) {
  let index = 0;
  return text.split(/(\s+)/).map((part, key) =>
    !part || /^\s+$/.test(part) ? (
      part
    ) : (
      <span key={key} className="w">
        <i style={{ "--i": index++ } as CSSProperties}>{part}</i>
      </span>
    ),
  );
}

export default function SectionHeading({
  id,
  title,
  lede,
}: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <h2
        id={`${id}-title`}
        data-words
        className="section-title font-semibold text-primary"
      >
        <RevealWords text={title} />
      </h2>
      {lede && (
        <p data-fade className="mt-4 max-w-2xl leading-relaxed text-secondary">
          {lede}
        </p>
      )}
    </div>
  );
}
