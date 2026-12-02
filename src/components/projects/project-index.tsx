"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { format } from "@/lib/format";
import type { ProjectKind } from "@/types/portfolio";

export interface IndexEntry {
  key: string;
  name: string;
  type: string;
  technologies: string[];
  kind: ProjectKind;
  kindLabel: string;
  href: string | null;
  external: boolean;
  image?: string;
}

interface ProjectIndexProps {
  entries: IndexEntry[];
  filters: readonly string[];
  labels: {
    filter: string;
    all: string;
    total: string;
    filtered: string;
    newTab: string;
  };
}

const PEEK_OFFSET = 200;

/** Prévia que acompanha o cursor com atraso suave (só em ponteiro fino). */
function usePeek() {
  const element = useRef<HTMLDivElement>(null);
  const mover = useRef<(x: number, y: number, jump: boolean) => void>(null);

  useEffect(() => {
    let frame = 0;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const step = () => {
      const node = element.current;
      if (!node) return;
      current.x += (target.x - current.x) * 0.18;
      current.y += (target.y - current.y) * 0.18;
      node.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      const moving =
        Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.5;
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    mover.current = (x, y, jump) => {
      target.x = x + PEEK_OFFSET;
      target.y = y;
      if (jump) Object.assign(current, target);
      if (!frame) frame = requestAnimationFrame(step);
    };
    return () => cancelAnimationFrame(frame);
  }, []);

  const move = useCallback(
    (x: number, y: number, jump = false) => mover.current?.(x, y, jump),
    [],
  );
  return { element, move };
}

export default function ProjectIndex({
  entries,
  filters,
  labels,
}: ProjectIndexProps) {
  const [filter, setFilter] = useState<string | null>(null);
  const [peek, setPeek] = useState<IndexEntry | null>(null);
  const { element: peekElement, move } = usePeek();

  const matches = (entry: IndexEntry) =>
    filter === null || entry.technologies.includes(filter);
  const matching = entries.filter(matches).length;
  const status =
    filter === null
      ? format(labels.total, { n: entries.length })
      : format(labels.filtered, {
          n: matching,
          total: entries.length,
          tech: filter,
        });

  return (
    <>
      <div className="index-filter" role="group" aria-label={labels.filter}>
        <span className="mono muted index-filter-label" aria-hidden="true">
          {labels.filter}
        </span>
        {[null, ...filters].map((tech) => (
          <button
            key={tech ?? "all"}
            type="button"
            className="chip"
            aria-pressed={filter === tech}
            onClick={() => setFilter(tech)}
          >
            {tech ?? labels.all}
          </button>
        ))}
        <span className="mono muted index-count" role="status">
          {status}
        </span>
      </div>

      <ol
        className="index"
        data-draw
        onPointerMove={(event) => move(event.clientX, event.clientY)}
        onPointerLeave={() => setPeek(null)}
      >
        {entries.map((entry, i) => {
          const match = matches(entry);
          return (
            <li
              key={entry.key}
              className="index-row"
              data-dim={!match || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse" || !match) return;
                if (!peek) move(event.clientX, event.clientY, true);
                setPeek(entry);
              }}
            >
              <span className="index-number mono" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="index-name">
                {entry.href ? (
                  <a
                    href={entry.href}
                    {...(entry.external && {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    })}
                  >
                    {entry.name}
                    {entry.external && (
                      <span className="sr-only">{labels.newTab}</span>
                    )}
                  </a>
                ) : (
                  entry.name
                )}
              </h3>
              <p className="index-type">{entry.type}</p>
              <p className="index-tech mono">
                {entry.technologies.map((tech, j) => (
                  <span key={tech}>
                    {j > 0 && " · "}
                    <mark data-hit={tech === filter || undefined}>{tech}</mark>
                  </span>
                ))}
              </p>
              <span className="tag mono" data-kind={entry.kind}>
                {entry.kindLabel}
              </span>
              <span className="index-arrow" aria-hidden="true">
                ↗
              </span>
            </li>
          );
        })}
      </ol>

      <div
        ref={peekElement}
        className="index-peek"
        data-visible={peek ? true : undefined}
        aria-hidden="true"
      >
        {peek?.image ? (
          <Image
            key={peek.image}
            src={peek.image}
            alt=""
            fill
            sizes="340px"
            className="index-peek-image"
          />
        ) : (
          peek && (
            <div className="index-peek-card">
              <span className="mono">{peek.kindLabel}</span>
              <b>{peek.name}</b>
              <span className="mono">{peek.technologies.join(" / ")}</span>
            </div>
          )
        )}
      </div>
    </>
  );
}
