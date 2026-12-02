"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { scrollToTarget } from "@/components/smooth-scroll";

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
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!pinned.matches) return;
      const rect = story.getBoundingClientRect();
      const length = rect.height - innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / length));
      const scaled = progress * steps.length;
      setCurrent(Math.min(steps.length - 1, Math.floor(scaled)));
      fills.current.forEach((fill, i) =>
        fill?.style.setProperty(
          "transform",
          `scaleX(${Math.min(1, Math.max(0, scaled - i))})`,
        ),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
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
    <div ref={section} className="case-pin">
      <div className="wrap" data-leave>
        {heading}
        <div className="case-grid">
          <div>
            {intro}
            <ol className="case-steps">
              {steps.map((step, i) => (
                <li key={step.key} data-active={i === current || undefined}>
                  <button
                    type="button"
                    aria-current={i === current ? "step" : undefined}
                    onClick={() => select(i)}
                  >
                    <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                    <b>{step.title}</b>
                    <span className="case-step-text">{step.text}</span>
                    <span
                      className="case-step-fill"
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
            <figure className="browser">
              <div className="browser-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span className="mono muted">{new URL(url).host}</span>
              </div>
              <div className="browser-view">
                {steps.map((step, i) => (
                  <Image
                    key={step.key}
                    src={step.src}
                    alt={step.alt}
                    fill
                    sizes="(min-width: 900px) 58vw, 100vw"
                    className="browser-shot"
                    data-active={i === current || undefined}
                    aria-hidden={i !== current}
                  />
                ))}
              </div>
            </figure>
            <p className="browser-meta mono muted">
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
