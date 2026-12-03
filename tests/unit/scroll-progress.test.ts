import { describe, expect, it } from "vitest";
import {
  activeSection,
  heroProgress,
  leaveAmount,
  pageProgress,
  pinnedProgress,
  sheetEntered,
  stepsFor,
} from "@/lib/scroll-progress";

describe("progressos da rolagem", () => {
  it("abertura e página ficam entre 0 e 1", () => {
    expect(heroProgress(0, 900)).toBe(0);
    expect(heroProgress(450, 900)).toBe(0.5);
    expect(heroProgress(5000, 900)).toBe(1);
    expect(pageProgress(100, 0)).toBe(0);
  });

  it("folha entra pelo fundo e seção sai pelo topo", () => {
    expect(sheetEntered(900, 900)).toBe(0);
    expect(sheetEntered(0, 900)).toBe(1);
    expect(leaveAmount(900, 900)).toBe(0);
    expect(leaveAmount(0, 900)).toBe(1);
  });

  it("case preso percorre as três etapas", () => {
    expect(pinnedProgress(0, 2700, 900)).toBe(0);
    expect(pinnedProgress(-900, 2700, 900)).toBe(0.5);
    expect(pinnedProgress(-100, 800, 900)).toBe(0);
    expect(stepsFor(0, 3).current).toBe(0);
    expect(stepsFor(0.5, 3)).toEqual({ current: 1, fills: [1, 0.5, 0] });
    expect(stepsFor(1, 3).current).toBe(2);
  });

  it("seção ativa segue a linha de ativação e ignora a abertura", () => {
    const tops = [
      { id: "inicio", top: -100 },
      { id: "projetos", top: 300 },
      { id: "case", top: 1200 },
    ];
    expect(activeSection(tops, 900, false)).toBe("projetos");
    expect(activeSection([{ id: "inicio", top: 0 }], 900, false)).toBeNull();
    expect(activeSection(tops, 900, true)).toBe("case");
  });
});
