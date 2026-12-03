import styles from "./hero-stage.module.css";
// Versão estática das três camadas, em SVG isométrico. É o que aparece antes
// do 3D carregar e o que fica para quem prefere movimento reduzido, não tem
// WebGL ou economiza dados. As cores vêm dos tokens do tema.
const HALF_WIDTH = 150;
const HALF_DEPTH = 78;
const THICKNESS = 20;
const CENTER_X = 200;

function Slab({ y, layer }: { y: number; layer: number }) {
  const top = [
    [CENTER_X, y - HALF_DEPTH],
    [CENTER_X + HALF_WIDTH, y],
    [CENTER_X, y + HALF_DEPTH],
    [CENTER_X - HALF_WIDTH, y],
  ];
  const left = [
    [CENTER_X - HALF_WIDTH, y],
    [CENTER_X, y + HALF_DEPTH],
    [CENTER_X, y + HALF_DEPTH + THICKNESS],
    [CENTER_X - HALF_WIDTH, y + THICKNESS],
  ];
  const right = [
    [CENTER_X, y + HALF_DEPTH],
    [CENTER_X + HALF_WIDTH, y],
    [CENTER_X + HALF_WIDTH, y + THICKNESS],
    [CENTER_X, y + HALF_DEPTH + THICKNESS],
  ];
  const points = (list: number[][]) => list.map((p) => p.join(",")).join(" ");
  return (
    <g className={styles.layersSlab} data-layer={layer}>
      <polygon points={points(left)} className={styles.sideLeft} />
      <polygon points={points(right)} className={styles.sideRight} />
      <polygon points={points(top)} className={styles.top} />
    </g>
  );
}

export default function LayersIllustration() {
  return (
    <svg
      className={styles.layersIllustration}
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx="200"
        cy="330"
        rx="165"
        ry="40"
        className={styles.layersShadow}
      />
      <Slab y={270} layer={0} />
      <Slab y={200} layer={1} />
      <Slab y={130} layer={2} />
    </svg>
  );
}
