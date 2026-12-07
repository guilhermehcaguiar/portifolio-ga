"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { format } from "@/lib/format";
import { damp, frameDelta } from "@/lib/motion";
import type { ProjectEntry } from "@/lib/projects";
import styles from "./project-index.module.css";

interface ProjectIndexProps {
  entries: ProjectEntry[];
  filters: readonly string[];
  labels: {
    filter: string;
    all: string;
    total: string;
    filtered: string;
    newTab: string;
    detail: {
      context: string;
      contribution: string;
      result: string;
      close: string;
      github: string;
      site: string;
    };
  };
}

const PEEK_OFFSET = 200;
/** Fração da distância percorrida por quadro (60 fps) ao seguir o cursor. */
const PEEK_FOLLOW = 0.18;

/** Prévia que acompanha o cursor com atraso suave (só em ponteiro fino). */
function usePeek() {
  const element = useRef<HTMLDivElement>(null);
  const mover = useRef<(x: number, y: number, jump: boolean) => void>(null);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const step = (now: number) => {
      const node = element.current;
      if (!node) return;
      const dt = frameDelta(last || now - 1000 / 60, now);
      last = now;
      current.x = damp(current.x, target.x, PEEK_FOLLOW, dt);
      current.y = damp(current.y, target.y, PEEK_FOLLOW, dt);
      node.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      const moving =
        Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.5;
      frame = moving ? requestAnimationFrame(step) : 0;
      if (!frame) last = 0;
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
  const [peek, setPeek] = useState<ProjectEntry | null>(null);
  const [selected, setSelected] = useState<ProjectEntry | null>(null);
  const { element: peekElement, move } = usePeek();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (selected && !node.open) node.showModal();
    if (!selected && node.open) node.close();
  }, [selected]);

  const close = () => setSelected(null);

  const matches = (entry: ProjectEntry) =>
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
      <div
        className={styles.indexFilter}
        role="group"
        data-index-filter
        aria-label={labels.filter}
      >
        <span
          className={`mono muted ${styles.indexFilterLabel}`}
          aria-hidden="true"
        >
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
        <span className={`mono muted ${styles.indexCount}`} role="status">
          {status}
        </span>
      </div>

      <ol
        className={styles.index}
        data-draw
        onPointerMove={(event) => move(event.clientX, event.clientY)}
        onPointerLeave={() => setPeek(null)}
      >
        {entries.map((entry, i) => {
          const match = matches(entry);
          return (
            <li
              key={entry.key}
              data-project={entry.key}
              className={styles.indexRow}
              data-dim={!match || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse" || !match) return;
                if (!peek) move(event.clientX, event.clientY, true);
                setPeek(entry);
              }}
            >
              <span className={`${styles.indexNumber} mono`} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className={styles.indexName}>
                {entry.isFeatured && entry.href ? (
                  <a href={entry.href}>{entry.name}</a>
                ) : (
                  <button
                    type="button"
                    className={styles.indexOpen}
                    aria-haspopup="dialog"
                    onClick={(event) => {
                      trigger.current = event.currentTarget;
                      setSelected(entry);
                    }}
                  >
                    {entry.name}
                  </button>
                )}
              </h3>
              <div className={styles.indexMeta}>
                <p className={styles.indexType}>{entry.type}</p>
                <span className="tag mono" data-kind={entry.kind}>
                  {entry.kindLabel}
                </span>
              </div>
              <p className={`${styles.indexTech} mono`}>
                {entry.technologies.map((tech, j) => (
                  <span key={tech}>
                    {j > 0 && " · "}
                    <mark data-hit={tech === filter || undefined}>{tech}</mark>
                  </span>
                ))}
              </p>
              {entry.image && (
                <span
                  className={styles.indexThumb}
                  data-thumb
                  aria-hidden="true"
                >
                  <Image src={entry.image} alt="" fill sizes="72px" />
                </span>
              )}
              <span className={styles.indexArrow} aria-hidden="true">
                ↗
              </span>
            </li>
          );
        })}
      </ol>

      <dialog
        ref={dialog}
        className={styles.detail}
        aria-labelledby={titleId}
        data-lenis-prevent
        onClose={() => {
          // Evento "close" chega com o modal já fechado: o fundo não está mais
          // inerte, então o foco volta ao botão de origem (Esc, X ou fundo).
          setSelected(null);
          trigger.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {selected && (
          <div className={styles.detailBody}>
            <span className={styles.detailGrip} aria-hidden="true" />
            <button
              type="button"
              className={styles.detailClose}
              onClick={close}
              aria-label={labels.detail.close}
            >
              <span aria-hidden="true">
                <span className={styles.detailEsc}>Esc </span>✕
              </span>
            </button>
            {selected.image && (
              <div className={styles.detailImage}>
                <Image
                  src={selected.image}
                  alt={selected.imageAlt ?? ""}
                  fill
                  sizes="(max-width: 640px) 100vw, 640px"
                />
              </div>
            )}
            <div className={styles.detailHead}>
              <div className={styles.detailMeta}>
                <span className={`${styles.detailIndex} mono`} aria-hidden="true">
                  {String(
                    entries.findIndex((e) => e.key === selected.key) + 1,
                  ).padStart(2, "0")}
                  {" / "}
                  {String(entries.length).padStart(2, "0")}
                </span>
                <span className="tag mono" data-kind={selected.kind}>
                  {selected.kindLabel}
                </span>
                {selected.type && (
                  <span className={styles.indexType}>{selected.type}</span>
                )}
              </div>
              <h3 id={titleId} className={styles.detailTitle}>
                {selected.name}
                <span className="dot" aria-hidden="true">
                  .
                </span>
              </h3>
              {selected.description && (
                <p className={styles.detailLead}>{selected.description}</p>
              )}
            </div>
            <div className={styles.detailRows}>
              {(
                [
                  ["context", labels.detail.context],
                  ["contribution", labels.detail.contribution],
                  ["result", labels.detail.result],
                ] as const
              ).map(
                ([field, heading]) =>
                  selected[field] && (
                    <section key={field} className={styles.detailSection}>
                      <h4 className="mono muted">{heading}</h4>
                      <p className={styles.detailText}>{selected[field]}</p>
                    </section>
                  ),
              )}
            </div>
            <ul className={styles.detailTech}>
              {selected.technologies.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
            {(selected.repositoryUrl || selected.deployUrl) && (
              <div className={styles.detailActions}>
                {selected.repositoryUrl && (
                  <a
                    className="btn btn-primary"
                    href={selected.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {labels.detail.github}
                    <span className="arrow" aria-hidden="true">
                      ↗
                    </span>
                    <span className="sr-only">{labels.newTab}</span>
                  </a>
                )}
                {selected.deployUrl && (
                  <a
                    className="btn btn-ghost"
                    href={selected.deployUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {labels.detail.site}
                    <span className="arrow" aria-hidden="true">
                      ↗
                    </span>
                    <span className="sr-only">{labels.newTab}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </dialog>

      <div
        ref={peekElement}
        className={styles.indexPeek}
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
            className={styles.indexPeekImage}
          />
        ) : (
          peek && (
            <div className={styles.indexPeekCard}>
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
