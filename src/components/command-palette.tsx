"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionary";
import type { ProjectEntry } from "@/lib/projects";
import type { SectionLink } from "@/lib/section-links";
import { toggleTheme } from "@/lib/theme";
import { copyEmail, onOpenPalette } from "@/lib/ui-events";
import {
  focusSection,
  scrollToTarget,
  startScroll,
  stopScroll,
} from "./smooth-scroll";
import styles from "./command-palette.module.css";

interface CommandPaletteProps {
  dict: Dictionary;
  sections: SectionLink[];
  projects: ProjectEntry[];
  email: string;
  links: { github: string; linkedin: string; otherLanguage: string };
}

interface Command {
  group: string;
  label: string;
  hint: string;
  run: () => void;
}

const normalize = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    // Um campo dentro de um <dialog> fechado não está recebendo texto.
    !target.closest("dialog:not([open])") &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/** Devolve o foco a quem abriu a busca; se ele sumiu, solta o foco. */
function restoreFocus(target: Element | null) {
  if (
    target instanceof HTMLElement &&
    target.isConnected &&
    target.checkVisibility()
  ) {
    target.focus({ preventScroll: true });
    return;
  }
  const active = document.activeElement;
  if (active instanceof HTMLElement && active.closest("dialog")) active.blur();
}

function goTo(href: string) {
  const target = document.querySelector<HTMLElement>(href);
  if (!target) return;
  history.pushState(null, "", href);
  scrollToTarget(target);
  focusSection(target);
}

const openExternal = (url: string) =>
  window.open(url, "_blank", "noopener,noreferrer");

/** Navegação rápida: `/` ou Ctrl/⌘+K abre; setas, Enter e Esc controlam. */
export default function CommandPalette({
  dict,
  sections,
  projects,
  email,
  links,
}: CommandPaletteProps) {
  const { palette } = dict;
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const commands = useMemo<Command[]>(
    () => [
      ...sections.map((section, index) => ({
        group: palette.goTo,
        label: section.label,
        hint: String(index).padStart(2, "0"),
        run: () => goTo(section.href),
      })),
      {
        group: palette.actions,
        label: palette.copyEmail,
        hint: "@",
        run: () => copyEmail(email, dict.contact.copied),
      },
      {
        group: palette.actions,
        label: palette.openGithub,
        hint: "↗",
        run: () => openExternal(links.github),
      },
      {
        group: palette.actions,
        label: palette.openLinkedin,
        hint: "↗",
        run: () => openExternal(links.linkedin),
      },
      {
        group: palette.actions,
        label: palette.toggleTheme,
        hint: "◐",
        run: () => void toggleTheme(),
      },
      {
        group: palette.actions,
        label: palette.switchLanguage,
        hint: "PT/EN",
        run: () => location.assign(links.otherLanguage),
      },
      ...projects
        .filter((project) => project.href)
        .map((project) => ({
          group: palette.projects,
          label: project.name,
          hint: project.kindLabel,
          run: () =>
            project.external
              ? openExternal(project.href!)
              : goTo(project.href!),
        })),
    ],
    [sections, projects, email, links, palette, dict.contact.copied],
  );

  const results = useMemo(
    () => commands.filter((c) => normalize(c.label).includes(normalize(query))),
    [commands, query],
  );
  const active = Math.min(selected, Math.max(results.length - 1, 0));

  const close = () => dialog.current?.close();

  useEffect(() => {
    const open = () => {
      const node = dialog.current;
      if (!node || node.open) return;
      opener.current = document.activeElement;
      setQuery("");
      setSelected(0);
      node.showModal();
      stopScroll();
      input.current?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (dialog.current?.open || isTyping(event.target)) return;
      const shortcut =
        event.key === "/" ||
        (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey));
      if (!shortcut) return;
      event.preventDefault();
      open();
    };
    document.addEventListener("keydown", onKey);
    const off = onOpenPalette(open);
    return () => {
      document.removeEventListener("keydown", onKey);
      off();
    };
  }, []);

  const run = (command?: Command) => {
    if (!command) return;
    // O comando decide o foco (ex.: a seção de destino); não devolver ao botão.
    opener.current = null;
    close();
    command.run();
  };

  const onInputKey = (event: React.KeyboardEvent) => {
    if (results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setSelected((active + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(results[active]);
    }
  };

  let lastGroup = "";
  return (
    <dialog
      ref={dialog}
      className={styles.palette}
      aria-label={palette.label}
      onClose={() => {
        startScroll();
        restoreFocus(opener.current);
      }}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className={styles.paletteBox}>
        <input
          ref={input}
          className={styles.paletteInput}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={
            results.length ? `${listId}-${active}` : undefined
          }
          aria-label={palette.placeholder}
          placeholder={palette.placeholder}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          onKeyDown={onInputKey}
        />
        <ul id={listId} role="listbox" className={styles.paletteList}>
          {results.length === 0 && (
            <li className={styles.paletteGroup} role="presentation">
              {palette.empty}
            </li>
          )}
          {results.map((command, index) => {
            const header =
              command.group !== lastGroup ? (lastGroup = command.group) : null;
            return [
              header && (
                <li
                  key={`group-${header}`}
                  className={`${styles.paletteGroup} mono`}
                  role="presentation"
                >
                  {header}
                </li>
              ),
              <li
                key={`${command.group}-${command.label}`}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                className={styles.paletteOption}
                onPointerMove={() => index !== active && setSelected(index)}
                onClick={() => run(command)}
              >
                <span>{command.label}</span>
                <span className="mono muted">{command.hint}</span>
              </li>,
            ];
          })}
        </ul>
        <p className={`${styles.paletteHints} mono muted`} aria-hidden="true">
          <span>{palette.hintMove}</span>
          <span>{palette.hintOpen}</span>
          <span>{palette.hintClose}</span>
        </p>
      </div>
    </dialog>
  );
}
