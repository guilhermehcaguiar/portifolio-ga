import { describe, expect, it } from "vitest";
import { getPortfolio } from "@/data/portfolio";
import { en } from "@/i18n/en";
import { ptBR } from "@/i18n/pt-BR";
import {
  CASE_HREF,
  projectDestination,
  toProjectEntries,
} from "@/lib/projects";

describe("projectDestination", () => {
  it("leva o destaque ao case, depois ao site, depois ao repositório", () => {
    expect(
      projectDestination({
        isFeatured: true,
        deployUrl: "https://a",
        repositoryUrl: null,
      }),
    ).toEqual({ href: CASE_HREF, external: false });
    expect(
      projectDestination({
        deployUrl: "https://site",
        repositoryUrl: "https://repo",
      }),
    ).toEqual({ href: "https://site", external: true });
    expect(
      projectDestination({ deployUrl: null, repositoryUrl: "https://repo" }),
    ).toEqual({ href: "https://repo", external: true });
    expect(
      projectDestination({ deployUrl: null, repositoryUrl: null }),
    ).toEqual({ href: null, external: false });
  });
});

describe("toProjectEntries", () => {
  for (const [locale, dict] of [
    ["pt-BR", ptBR],
    ["en", en],
  ] as const) {
    it(`todo projeto tem destino real e etiqueta traduzida (${locale})`, () => {
      const entries = toProjectEntries(
        getPortfolio(locale).projectIndex,
        dict.projects.kinds,
      );
      expect(entries).toHaveLength(7);
      for (const entry of entries) {
        expect(entry.href).toMatch(/^(#case|https:\/\/)/);
        expect(entry.kindLabel).toBe(dict.projects.kinds[entry.kind]);
      }
      expect(entries.filter((e) => e.href === CASE_HREF)).toHaveLength(1);
    });
  }
});
