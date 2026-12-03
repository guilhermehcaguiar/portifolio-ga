import type { ReactNode } from "react";
import type { SectionLink } from "@/lib/section-links";

interface PageSectionProps {
  section: SectionLink;
  className?: string;
  children: ReactNode;
  /** Atributos de dados usados pelas cenas de rolagem (ex.: data-sheet). */
  data?: Record<`data-${string}`, string | boolean>;
}

/**
 * Seção da página a partir do registro: id, título associado e foco
 * programático (destino das âncoras) vêm sempre do mesmo lugar.
 */
export default function PageSection({
  section,
  className,
  children,
  data,
}: PageSectionProps) {
  return (
    <section
      id={section.id}
      className={className}
      aria-labelledby={section.titleId}
      tabIndex={-1}
      {...data}
    >
      {children}
    </section>
  );
}
