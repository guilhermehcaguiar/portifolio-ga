"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { useActiveSection } from "@/lib/active-section";
import type { SectionLink } from "@/lib/section-links";
import { toggleTheme } from "@/lib/theme";
import { openPalette } from "@/lib/ui-events";
import { focusSection, scrollToTarget } from "./smooth-scroll";

interface NavbarProps {
  dict: Dictionary;
  locale: Locale;
  sections: SectionLink[];
  resume: string | null;
}

const DESKTOP = "(min-width: 900px)";

function ThemeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
    </svg>
  );
}

function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const english = locale === "en";
  return (
    <nav className="lang" aria-label={label}>
      {english ? (
        // Cada idioma é um layout raiz: a troca carrega um novo documento.
        // eslint-disable-next-line @next/next/no-html-link-for-pages
        <a href="/" hrefLang="pt-BR" lang="pt-BR" aria-label="Português (Brasil)">
          PT
        </a>
      ) : (
        <span aria-current="true">PT</span>
      )}
      <span aria-hidden="true">/</span>
      {english ? (
        <span aria-current="true">EN</span>
      ) : (
        <a href="/en" hrefLang="en" lang="en" aria-label="English">
          EN
        </a>
      )}
    </nav>
  );
}

export default function Navbar({ dict, locale, sections, resume }: NavbarProps) {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const links = sections.filter((section) => section.inNav);

  // Menu móvel: foco no primeiro link, Escape fecha, desktop fecha sozinho.
  useEffect(() => {
    if (!open) return;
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
    document.documentElement.dataset.menuOpen = "true";
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
      delete document.documentElement.dataset.menuOpen;
    };
  }, [open]);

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
    <header className="nav" data-menu-open={open || undefined}>
      <div className="wrap nav-row">
        <a className="brand" href="#inicio" aria-label={`GA., ${dict.footer.top}`}>
          GA<span className="dot">.</span>
        </a>

        <nav className="nav-links" aria-label={dict.nav.label}>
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

        <div className="nav-tools">
          <button
            type="button"
            className="tool tool-palette"
            onClick={openPalette}
            aria-label={dict.nav.palette}
            aria-keyshortcuts="/ Control+K"
          >
            <span className="tool-label">{dict.nav.paletteShort}</span>
            <kbd>/</kbd>
          </button>
          {resume && (
            <a className="tool tool-resume" href={resume} download>
              {dict.nav.resume}
            </a>
          )}
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <button
            type="button"
            className="tool tool-icon"
            onClick={toggleTheme}
            aria-label={dict.nav.theme}
          >
            <ThemeIcon />
          </button>
          <button
            ref={toggle}
            type="button"
            className="tool tool-icon nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? dict.nav.close : dict.nav.open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="nav-toggle-lines" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={menu}
        id="mobile-menu"
        className="mobile-menu"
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
      </div>
      <span className="nav-progress" data-scroll-progress aria-hidden="true" />
    </header>
  );
}
