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
    <g className="layers-slab" data-layer={layer}>
      <polygon points={points(left)} className="side-left" />
      <polygon points={points(right)} className="side-right" />
      <polygon points={points(top)} className="top" />
    </g>
  );
}

export default function LayersIllustration() {
  return (
    <svg
      className="layers-illustration"
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="200" cy="330" rx="165" ry="40" className="layers-shadow" />
      <Slab y={270} layer={0} />
      <Slab y={200} layer={1} />
      <Slab y={130} layer={2} />
    </svg>
  );
}
