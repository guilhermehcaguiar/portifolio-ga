"use client";

import { useActiveSection } from "@/lib/active-section";
import type { SectionLink } from "@/lib/section-links";
import styles from "./section-rail.module.css";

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
    <nav
      className={styles.rail}
      data-rail
      aria-label={label}
      data-visible={active ? true : undefined}
    >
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
                <span className={styles.railLabel}>{section.label}</span>
                <span className={styles.railBar} aria-hidden="true" />
              </a>
            </li>
          ))}
      </ol>
    </nav>
  );
}
