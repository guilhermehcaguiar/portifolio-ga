"use client";

import { useEffect, useRef, useState } from "react";
import { onScrollFrame } from "@/lib/scroll-frame";
import { heroProgress } from "@/lib/scroll-progress";
import { readTheme } from "@/lib/theme";
import type { HeroScene, HeroSceneLabels } from "./hero-scene";
import LayersIllustration from "./layers-illustration";
import styles from "./hero-stage.module.css";

interface HeroStageProps {
  label: string;
  dragHint: string;
  /** Rótulos na ordem banco de dados, API, interface. */
  layers: readonly [string, string, string];
  sceneLabels: HeroSceneLabels;
}

type Status = "static" | "loading" | "ready";

function canRender3d() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean };
    }
  ).connection;
  if (connection?.saveData) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

function whenIdle(callback: () => void) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(callback, { timeout: 1500 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 300);
  return () => clearTimeout(id);
}

function cssFont(variable: string, fallback: string) {
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue(variable)
      .trim() || fallback
  );
}

export default function HeroStage({
  label,
  dragHint,
  layers,
  sceneLabels,
}: HeroStageProps) {
  const canvasHost = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const [status, setStatus] = useState<Status>("static");
  const [highlight, setHighlight] = useState(-1);

  useEffect(() => {
    const host = canvasHost.current;
    const root = stage.current;
    if (!host || !root || !canRender3d()) return;

    let disposed = false;
    let visible = false;
    let cancelIdle: (() => void) | undefined;
    // Progresso da abertura, atualizado pelo quadro de rolagem compartilhado.
    let progress = heroProgress(scrollY, innerHeight);

    // A cena só desenha com a abertura visível, a aba em primeiro plano e
    // antes de ser coberta pela seção seguinte.
    const sync = () =>
      scene.current?.setActive(
        visible && document.visibilityState === "visible" && progress < 1,
      );

    const load = async () => {
      setStatus("loading");
      const display = cssFont("--font-display", "sans-serif");
      const mono = cssFont("--font-mono", "monospace");
      const [{ createHeroScene }] = await Promise.all([
        import("./hero-scene"),
        document.fonts.load(`800 40px ${display}`).catch(() => undefined),
        document.fonts.load(`500 40px ${mono}`).catch(() => undefined),
      ]);
      if (disposed) return;
      scene.current = createHeroScene({
        container: host,
        labels: sceneLabels,
        fonts: { display, mono },
        theme: readTheme(),
        reducedMotion: false,
        scrollProgress: () => progress,
        onHighlight: setHighlight,
      });
      setStatus("ready");
      sync();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !scene.current && !cancelIdle)
        cancelIdle = whenIdle(
          () => void load().catch(() => setStatus("static")),
        );
      sync();
    });
    observer.observe(root);

    const themeObserver = new MutationObserver(() =>
      scene.current?.setTheme(readTheme()),
    );
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const stopScroll = onScrollFrame(
      ({ scrollY, viewport }) => heroProgress(scrollY, viewport),
      (next) => {
        progress = next;
        sync();
      },
    );
    document.addEventListener("visibilitychange", sync);

    return () => {
      disposed = true;
      cancelIdle?.();
      stopScroll();
      observer.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [sceneLabels]);

  const pin = (layer: number) => {
    setHighlight(layer);
    scene.current?.setPinned(layer);
  };

  return (
    <div
      ref={stage}
      className={styles.heroStage}
      data-hero-stage
      data-status={status}
      data-highlight={highlight}
      role="img"
      aria-label={label}
    >
      <LayersIllustration />
      <div ref={canvasHost} className={styles.heroCanvas} />
      {status === "ready" && (
        <span className={`${styles.heroDragHint} mono`} aria-hidden="true">
          {dragHint}
        </span>
      )}
      <ul className={styles.heroLegend} aria-hidden="true">
        {[2, 1, 0].map((layer) => (
          <li key={layer}>
            <span
              className={styles.heroLegendItem}
              data-active={highlight === layer || undefined}
              onPointerEnter={() => pin(layer)}
              onPointerLeave={() => pin(-1)}
            >
              <span>
                {String(layer + 1).padStart(2, "0")} {layers[layer]}
              </span>
              <i />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
