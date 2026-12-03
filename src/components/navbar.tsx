"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { useActiveSection } from "@/lib/active-section";
import type { SectionLink } from "@/lib/section-links";
import { followSystemTheme, toggleTheme } from "@/lib/theme";
import { openPalette } from "@/lib/ui-events";
import {
  focusSection,
  scrollToTarget,
  startScroll,
  stopScroll,
} from "./smooth-scroll";
import styles from "./navbar.module.css";

interface NavbarProps {
  dict: Dictionary;
  locale: Locale;
  sections: SectionLink[];
  resume: string | null;
}

const DESKTOP = "(min-width: 900px)";
// Com o menu aberto, o resto da página não rola nem recebe foco.
const BACKGROUND = "#conteudo, [data-site-footer], [data-rail]";

function lockBackground(locked: boolean) {
  const root = document.documentElement;
  root.style.overflow = locked ? "hidden" : "";
  document
    .querySelectorAll<HTMLElement>(BACKGROUND)
    .forEach((element) => (element.inert = locked));
  if (locked) stopScroll();
  else startScroll();
}

function SearchIcon() {
  return (
    <svg
      className={styles.toolSearch}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        cx="11"
        cy="11"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m20 20-3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ThemeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
    </svg>
  );
}

function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const english = locale === "en";
  return (
    <nav className={styles.lang} aria-label={label}>
      {english ? (
        // Cada idioma é um layout raiz: a troca carrega um novo documento.
        // eslint-disable-next-line @next/next/no-html-link-for-pages
        <a href="/" hrefLang="pt-BR" lang="pt-BR">
          PT<span className="sr-only"> Português (Brasil)</span>
        </a>
      ) : (
        <span aria-current="true">PT</span>
      )}
      <span aria-hidden="true">/</span>
      {english ? (
        <span aria-current="true">EN</span>
      ) : (
        <a href="/en" hrefLang="en" lang="en">
          EN<span className="sr-only"> English</span>
        </a>
      )}
    </nav>
  );
}

export default function Navbar({
  dict,
  locale,
  sections,
  resume,
}: NavbarProps) {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const links = sections.filter((section) => section.inNav);

  useEffect(followSystemTheme, []);

  // Menu móvel: trava o fundo, foco no primeiro link, Escape fecha,
  // e passar para o desktop fecha sozinho.
  useEffect(() => {
    if (!open) return;
    lockBackground(true);
    menu.current?.querySelector("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const desktop = matchMedia(DESKTOP);
    const onDesktop = () => desktop.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
      lockBackground(false);
    };
  }, [open]);

  // A busca do menu fecha o painel antes de abrir a paleta.
  const searchFromMenu = () => {
    setOpen(false);
    // O foco vai para o botão do menu, que volta a recebê-lo ao fechar a busca.
    toggle.current?.focus();
    requestAnimationFrame(openPalette);
  };

  const goFromMenu = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.querySelector<HTMLElement>(
      event.currentTarget.hash,
    );
    if (!target) return;
    event.preventDefault();
    setOpen(false);
    history.pushState(null, "", event.currentTarget.hash);
    // Espera o menu sair antes de rolar e entregar o foco ao destino.
    requestAnimationFrame(() => {
      scrollToTarget(target);
      focusSection(target);
    });
  };

  return (
    <>
      <header className={styles.nav} data-menu-open={open || undefined}>
        <div className={`wrap ${styles.navRow}`}>
          <a
            className={styles.brand}
            href="#inicio"
            aria-label={`GA., ${dict.footer.top}`}
          >
            GA<span className="dot">.</span>
          </a>

          <nav className={styles.navLinks} aria-label={dict.nav.label}>
            {links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                aria-current={active === link.id ? "location" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className={styles.navTools}>
            <button
              type="button"
              className={`${styles.tool} ${styles.toolPalette}`}
              onClick={openPalette}
              aria-keyshortcuts="/ Control+K"
            >
              <SearchIcon />
              <span className={styles.toolLabel}>{dict.nav.search}</span>
              <kbd aria-hidden="true">/</kbd>
            </button>
            {resume && (
              <a
                className={`${styles.tool} ${styles.toolResume}`}
                href={resume}
                download
              >
                {dict.nav.resume}
              </a>
            )}
            <LanguageSwitch locale={locale} label={dict.nav.language} />
            <button
              type="button"
              className={`${styles.tool} ${styles.toolIcon}`}
              onClick={toggleTheme}
              aria-label={dict.nav.theme}
            >
              <ThemeIcon />
            </button>
            <button
              ref={toggle}
              type="button"
              className={`${styles.tool} ${styles.toolIcon} ${styles.navToggle}`}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? dict.nav.close : dict.nav.open}
              onClick={() => setOpen((value) => !value)}
            >
              <span className={styles.navToggleLines} aria-hidden="true" />
            </button>
          </div>
        </div>
        <span
          className={styles.navProgress}
          data-scroll-progress
          aria-hidden="true"
        />
      </header>

      {/* Fora do <header>: o desfoque da navbar não pode virar o bloco de
        contenção do painel fixo (no Safari, ele deixaria de cobrir a tela). */}
      <div
        ref={menu}
        id="mobile-menu"
        className={styles.mobileMenu}
        hidden={!open}
      >
        <nav className="wrap" aria-label={dict.nav.label}>
          {links.map((link, index) => (
            <a
              key={link.id}
              href={link.href}
              onClick={goFromMenu}
              aria-current={active === link.id ? "location" : undefined}
            >
              <span className="mono muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="wrap">
          <button
            type="button"
            className={styles.menuSearch}
            onClick={searchFromMenu}
          >
            <SearchIcon />
            {dict.nav.searchSite}
          </button>
        </div>
      </div>
    </>
  );
}
