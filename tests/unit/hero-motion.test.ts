import { describe, expect, it } from "vitest";
import {
  AUTO_SPIN,
  dragMotion,
  initialMotion,
  stepMotion,
  type MotionInput,
} from "@/components/hero/hero-motion";

const idle: MotionInput = {
  dragging: false,
  hoverTarget: 0,
  pointerX: 0,
  pointerY: 0,
  highlighted: -1,
  autoSpin: true,
};

function run(
  fps: number,
  seconds: number,
  input: MotionInput,
  start = initialMotion(3),
) {
  let state = start;
  for (let i = 0; i < fps * seconds; i++)
    state = stepMotion(state, input, 1 / fps);
  return state;
}

describe("stepMotion", () => {
  it("gira na mesma velocidade em 60, 120 e 144 Hz", () => {
    const at60 = run(60, 1, idle);
    for (const fps of [120, 144]) {
      expect(run(fps, 1, idle).spin).toBeCloseTo(at60.spin, 6);
    }
    expect(at60.spin - initialMotion(3).spin).toBeCloseTo(AUTO_SPIN, 6);
  });

  it("aproxima hover, inclinação e elevação igualmente em qualquer taxa", () => {
    const input = { ...idle, hoverTarget: 1, pointerX: 0.5, highlighted: 2 };
    const at60 = run(60, 0.5, input);
    const at120 = run(120, 0.5, input);
    expect(at120.hover).toBeCloseTo(at60.hover, 6);
    expect(at120.tiltX).toBeCloseTo(at60.tiltX, 6);
    expect(at120.lifts[2]).toBeCloseTo(at60.lifts[2], 6);
    expect(at60.lifts[0]).toBe(0);
  });

  it("perde a inércia do arrasto no mesmo ritmo em qualquer taxa", () => {
    const flung = dragMotion(initialMotion(3), 40);
    const still = { ...idle, autoSpin: false };
    expect(run(120, 1, still, flung).spin).toBeCloseTo(
      run(60, 1, still, flung).spin,
      6,
    );
    expect(run(60, 2, still, flung).velocity).toBeLessThan(0.01);
  });

  it("não avança o giro enquanto o usuário arrasta", () => {
    const start = initialMotion(3);
    const state = run(60, 1, { ...idle, dragging: true }, start);
    expect(state.spin).toBe(start.spin);
  });
});
