import { damp, REFERENCE_FPS } from "@/lib/motion";

// Física das camadas da abertura: giro com inércia, inclinação pelo ponteiro,
// afastamento ao aproximar o cursor e elevação da camada destacada.
// Função pura e independente da taxa de quadros (testada em hero-motion.test).

/** Giro automático em repouso, em radianos por segundo. */
export const AUTO_SPIN = 0.108;
/** Radianos de giro por pixel arrastado. */
export const DRAG_SENSITIVITY = 0.006;
/** Fração da velocidade mantida por quadro de referência (inércia). */
const INERTIA = 0.94;
const INERTIA_RATE = -Math.log(INERTIA);
/** Elevação da camada sob o ponteiro, em unidades da cena. */
export const HIGHLIGHT_LIFT = 0.28;

export interface MotionState {
  spin: number;
  /** Velocidade de giro, em radianos por quadro de referência (60 fps). */
  velocity: number;
  hover: number;
  tiltX: number;
  tiltY: number;
  lifts: number[];
}

export interface MotionInput {
  dragging: boolean;
  /** 1 com o ponteiro sobre a cena (ou uma camada fixada pela legenda). */
  hoverTarget: number;
  pointerX: number;
  pointerY: number;
  /** Camada destacada (0 a 2) ou -1. */
  highlighted: number;
  autoSpin: boolean;
}

export function initialMotion(layers: number): MotionState {
  return {
    spin: 0.6,
    velocity: 0,
    hover: 0,
    tiltX: 0,
    tiltY: 0,
    lifts: Array.from({ length: layers }, () => 0),
  };
}

/** Avança o estado em `dt` segundos. */
export function stepMotion(
  state: MotionState,
  input: MotionInput,
  dt: number,
): MotionState {
  const frames = dt * REFERENCE_FPS;
  let { spin, velocity } = state;
  if (!input.dragging) {
    // Integral exata do decaimento: o giro percorrido não depende de quantos
    // quadros cabem em dt.
    const decay = Math.pow(INERTIA, frames);
    spin += (velocity * (1 - decay)) / INERTIA_RATE;
    velocity *= decay;
    if (input.autoSpin) spin += AUTO_SPIN * dt;
  }
  return {
    spin,
    velocity,
    hover: damp(state.hover, input.hoverTarget, 0.08, dt),
    tiltX: damp(state.tiltX, input.pointerX, 0.06, dt),
    tiltY: damp(state.tiltY, input.pointerY, 0.06, dt),
    lifts: state.lifts.map((lift, i) =>
      damp(lift, input.highlighted === i ? HIGHLIGHT_LIFT : 0, 0.12, dt),
    ),
  };
}

/** Arrasto: o deslocamento do ponteiro gira na hora e vira a velocidade. */
export function dragMotion(
  state: MotionState,
  deltaPixels: number,
): MotionState {
  const velocity = deltaPixels * DRAG_SENSITIVITY;
  return { ...state, spin: state.spin + velocity, velocity };
}
