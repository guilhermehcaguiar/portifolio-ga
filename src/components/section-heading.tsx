import type { CSSProperties, ReactNode } from "react";
import type { SplitTitle } from "@/i18n/dictionary";
import type { SectionLink } from "@/lib/section-links";

/**
 * Palavras que sobem de uma máscara ao entrar na tela. A divisão acontece no
 * servidor, então o nome acessível continua sendo o texto original.
 */
export function RevealWords({
  text,
  offset = 0,
}: {
  text: string;
  offset?: number;
}) {
  let index = offset;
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

const wordCount = (text: string) => text.trim().split(/\s+/).length;

/** Título em duas partes: forte + leve, com a revelação palavra a palavra. */
export function SplitHeading({
  id,
  title,
  suffix,
}: {
  id: string;
  title: SplitTitle | readonly [string];
  suffix?: ReactNode;
}) {
  const [strong, light] = title;
  return (
    <h2 id={id} className="section-title" data-words>
      <RevealWords text={strong} />
      {light && (
        <>
          {" "}
          <span className="light">
            <RevealWords text={light} offset={wordCount(strong)} />
          </span>
        </>
      )}
      {suffix}
    </h2>
  );
}

/** Numeração e rótulo da seção ("03 / Sobre"), decorativos para leitores de tela. */
export function SectionIndex({ section }: { section: SectionLink }) {
  return (
    <p className="section-index mono" aria-hidden="true">
      {section.number} / {section.label}
    </p>
  );
}

interface SectionHeadingProps {
  section: SectionLink;
  title: SplitTitle | readonly [string];
  suffix?: ReactNode;
}

export default function SectionHeading({
  section,
  title,
  suffix,
}: SectionHeadingProps) {
  return (
    <div className="section-head">
      <SectionIndex section={section} />
      <SplitHeading id={section.titleId} title={title} suffix={suffix} />
    </div>
  );
}
