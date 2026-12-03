"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { scrollToTarget } from "@/components/smooth-scroll";
import { onScrollFrame } from "@/lib/scroll-frame";
import { pinnedProgress, stepsFor } from "@/lib/scroll-progress";
import styles from "./case.module.css";

export interface CaseStep {
  key: string;
  title: string;
  text: string;
  src: string;
  alt: string;
}

interface CaseStudyProps {
  steps: CaseStep[];
  url: string;
  stack: string;
  heading: ReactNode;
  intro: ReactNode;
  actions: ReactNode;
}

const PINNED = "(min-width: 900px)";

/**
 * No desktop a seção fica presa na tela e a rolagem percorre as etapas
 * (início, catálogo, carrinho). No celular, as etapas são botões comuns.
 */
export default function CaseStudy({
  steps,
  url,
  stack,
  heading,
  intro,
  actions,
}: CaseStudyProps) {
  const section = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const story = section.current?.closest("section");
    if (!story) return;
    const pinned = matchMedia(PINNED);
    return onScrollFrame(
      ({ viewport }) => {
        if (!pinned.matches) return null;
        const rect = story.getBoundingClientRect();
        return pinnedProgress(rect.top, rect.height, viewport);
      },
      (progress) => {
        if (progress === null) return;
        const { current, fills: amounts } = stepsFor(progress, steps.length);
        setCurrent(current);
        fills.current.forEach((fill, i) =>
          fill?.style.setProperty("transform", `scaleX(${amounts[i]})`),
        );
      },
    );
  }, [steps.length]);

  const select = (index: number) => {
    const story = section.current?.closest("section");
    if (!story || !matchMedia(PINNED).matches) {
      setCurrent(index);
      return;
    }
    const length = story.offsetHeight - innerHeight;
    scrollToTarget(story.offsetTop + (length * (index + 0.5)) / steps.length);
  };

  return (
    <div ref={section} className={styles.casePin}>
      <div className="wrap" data-leave>
        {heading}
        <div className={styles.caseGrid}>
          <div>
            {intro}
            <ol className={styles.caseSteps}>
              {steps.map((step, i) => (
                <li key={step.key} data-active={i === current || undefined}>
                  <button
                    type="button"
                    aria-current={i === current ? "step" : undefined}
                    onClick={() => select(i)}
                  >
                    <span className="mono">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <b>{step.title}</b>
                    <span className={styles.caseStepText}>{step.text}</span>
                    <span
                      className={styles.caseStepFill}
                      ref={(node) => {
                        fills.current[i] = node;
                      }}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ol>
            {actions}
          </div>
          <div>
            <figure className={styles.browser}>
              <div className={styles.browserBar} aria-hidden="true">
                <i />
                <i />
                <i />
                <span className="mono muted">{new URL(url).host}</span>
              </div>
              <div className={styles.browserView}>
                {steps.map((step, i) => (
                  <Image
                    key={step.key}
                    src={step.src}
                    alt={step.alt}
                    fill
                    sizes="(min-width: 900px) 58vw, 100vw"
                    className={styles.browserShot}
                    data-active={i === current || undefined}
                    aria-hidden={i !== current}
                  />
                ))}
              </div>
            </figure>
            <p className={`${styles.browserMeta} mono muted`}>
              <span>{stack}</span>
              <span aria-hidden="true">
                {String(current + 1).padStart(2, "0")} /{" "}
                {String(steps.length).padStart(2, "0")}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
