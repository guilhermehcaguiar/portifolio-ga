"use client";

import { useActiveSection } from "@/lib/active-section";
import type { SectionLink } from "@/lib/section-links";

/** Trilho lateral de seções (desktop largo); some na abertura. */
export default function SectionRail({
  sections,
  label,
}: {
  sections: SectionLink[];
  label: string;
}) {
  const active = useActiveSection();
  return (
    <nav className="rail" aria-label={label} data-visible={active ? true : undefined}>
      <ol>
        {sections
          .filter((section) => section.id !== "inicio")
          .map((section) => (
            <li key={section.id}>
              <a
                href={section.href}
                aria-current={active === section.id ? "location" : undefined}
                tabIndex={active ? undefined : -1}
              >
                <span className="rail-label">{section.label}</span>
                <span className="rail-bar" aria-hidden="true" />
              </a>
            </li>
          ))}
      </ol>
    </nav>
  );
}
