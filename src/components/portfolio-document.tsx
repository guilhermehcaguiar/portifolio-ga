import { Archivo, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import {
  email,
  getPortfolio,
  githubProfileUrl,
  linkedinProfileUrl,
  person,
} from "@/data/portfolio";
import { toProjectEntries } from "@/lib/projects";
import { getResume } from "@/lib/resume";
import { getSections } from "@/lib/section-links";
import { themeInitScript } from "@/lib/theme";
import CommandPalette from "./command-palette";
import Footer from "./footer";
import MotionEnhancements from "./motion-enhancements";
import Navbar from "./navbar";
import ScrollScenes from "./scroll-scenes";
import SectionRail from "./section-rail";
import SmoothScroll from "./smooth-scroll";
import Toaster from "./toaster";
import "@/app/globals.css";

// Archivo com eixo de largura: expandida nos títulos, normal no texto.
const display = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});
// JetBrains Mono para rótulos, numeração, tecnologias e atalhos.
const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export default function PortfolioDocument({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const sections = getSections(dict);
  const resume = getResume(locale);
  const projects = toProjectEntries(
    getPortfolio(locale).projectIndex,
    dict.projects.kinds,
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    jobTitle: person.jobTitle,
    email,
    sameAs: person.sameAs,
  };
  return (
    <html
      lang={locale}
      data-theme="light"
      className={`${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Antes do conteúdo: tema salvo e classe js (revelações só com JS). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `${themeInitScript};document.documentElement.classList.add('js')`,
          }}
        />
        <a href="#conteudo" className="skip-link">
          {dict.skip}
        </a>
        <Navbar
          dict={dict}
          locale={locale}
          sections={sections}
          resume={resume}
        />
        <SectionRail sections={sections} label={dict.nav.sections} />
        <main id="conteudo" tabIndex={-1}>
          {children}
        </main>
        <Footer dict={dict} />
        <CommandPalette
          dict={dict}
          sections={sections}
          projects={projects}
          email={email}
          links={{
            github: githubProfileUrl,
            linkedin: linkedinProfileUrl,
            otherLanguage: locale === "en" ? "/" : "/en",
          }}
        />
        <Toaster />
        <MotionEnhancements />
        <SmoothScroll />
        <ScrollScenes />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
