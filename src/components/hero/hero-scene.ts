import {
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { frameDelta } from "@/lib/motion";
import type { Theme } from "@/lib/theme";
import { dragMotion, initialMotion, stepMotion } from "./hero-motion";

// Três camadas empilhadas (banco de dados → API → interface) que ilustram
// "do banco de dados à interface". Módulo sem React: o componente cria, liga,
// desliga e descarta a cena. Só renderiza enquanto `setActive(true)`.

export interface HeroSceneLabels {
  database: string;
  api: string;
  ui: string;
  table: string;
  rows: string;
}

export interface HeroSceneOptions {
  container: HTMLElement;
  labels: HeroSceneLabels;
  fonts: { display: string; mono: string };
  theme: Theme;
  reducedMotion: boolean;
  /** 0 com a abertura inteira na tela, 1 quando ela foi coberta. */
  scrollProgress: () => number;
  /** Camada sob o ponteiro (0 a 2) ou -1. */
  onHighlight: (layer: number) => void;
}

export interface HeroScene {
  setActive(active: boolean): void;
  setTheme(theme: Theme): void;
  /** Destaque vindo de fora da cena (legenda); -1 devolve o controle ao ponteiro. */
  setPinned(layer: number): void;
  dispose(): void;
}

const SLAB = { width: 2.7, height: 0.3 };
const TEXTURE_SIZE = 1024;
const COLORS = {
  light: { database: "#1B1B19", api: "#2557E8", ui: "#FBFAF7", shadow: 0.13 },
  dark: { database: "#2A2926", api: "#3D6BF0", ui: "#E9E7E1", shadow: 0.45 },
} as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOutQuart = (x: number) => 1 - Math.pow(1 - x, 4);

type Draw = (g: CanvasRenderingContext2D) => void;

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function drawInterface(fonts: HeroSceneOptions["fonts"], label: string): Draw {
  return (g) => {
    g.strokeStyle = "rgba(18,18,17,.22)";
    g.lineWidth = 4;
    roundRect(g, 90, 90, 844, 844, 28);
    g.stroke();
    g.fillStyle = "rgba(18,18,17,.12)";
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(140 + i * 40, 140, 11, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(90, 186, 844, 3);
    g.font = `800 92px ${fonts.display}`;
    g.fillStyle = "#121211";
    g.fillText("GA", 140, 330);
    g.fillStyle = "#2557E8";
    g.fillText(".", 140 + g.measureText("GA").width + 4, 330);
    g.fillStyle = "rgba(18,18,17,.14)";
    [520, 440, 300].forEach((w, i) => {
      roundRect(g, 140, 380 + i * 40, w, 18, 9);
      g.fill();
    });
    g.fillStyle = "#2557E8";
    roundRect(g, 140, 520, 220, 70, 14);
    g.fill();
    g.strokeStyle = "rgba(18,18,17,.3)";
    roundRect(g, 380, 520, 190, 70, 14);
    g.stroke();
    [140, 400, 660].forEach((x, i) => {
      g.fillStyle = i === 0 ? "rgba(37,87,232,.14)" : "rgba(18,18,17,.07)";
      roundRect(g, x, 650, 224, 220, 18);
      g.fill();
    });
    g.fillStyle = "rgba(18,18,17,.45)";
    g.font = `500 30px ${fonts.mono}`;
    g.textAlign = "right";
    g.fillText(label, 890, 145);
  };
}

function drawApi(fonts: HeroSceneOptions["fonts"], label: string): Draw {
  return (g) => {
    g.fillStyle = "rgba(255,255,255,.95)";
    g.font = `800 210px ${fonts.display}`;
    g.fillText("{ }", 120, 330);
    g.font = `500 44px ${fonts.mono}`;
    ["GET", "POST", "PATCH", "DELETE"].forEach((method, i) => {
      const y = 480 + i * 92;
      g.fillStyle = "rgba(255,255,255,.18)";
      roundRect(g, 120, y - 56, 784, 76, 14);
      g.fill();
      g.fillStyle = "#fff";
      g.fillText(method, 150, y);
      g.fillStyle = "rgba(255,255,255,.7)";
      g.fillText("/api", 470, y);
    });
    g.fillStyle = "rgba(255,255,255,.75)";
    g.font = `500 30px ${fonts.mono}`;
    g.textAlign = "right";
    g.fillText(label, 890, 170);
  };
}

function drawDatabase(
  fonts: HeroSceneOptions["fonts"],
  labels: HeroSceneLabels,
): Draw {
  return (g) => {
    const x = 230;
    const y = 180;
    g.strokeStyle = "rgba(236,235,230,.85)";
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(x, y, 90, 30, 0, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 90, y);
    g.lineTo(x - 90, y + 150);
    g.ellipse(x, y + 150, 90, 30, 0, Math.PI, 0, true);
    g.lineTo(x + 90, y);
    g.stroke();
    g.beginPath();
    g.ellipse(x, y + 75, 90, 30, 0, 0, Math.PI);
    g.stroke();
    g.strokeStyle = "rgba(236,235,230,.25)";
    g.lineWidth = 3;
    for (let r = 0; r < 6; r++) {
      g.beginPath();
      g.moveTo(420, 170 + r * 64);
      g.lineTo(910, 170 + r * 64);
      g.stroke();
    }
    for (const column of [420, 600, 760, 910]) {
      g.beginPath();
      g.moveTo(column, 170);
      g.lineTo(column, 490);
      g.stroke();
    }
    g.fillStyle = "#6A93FF";
    g.fillRect(420, 170, 490, 64);
    g.font = `500 34px ${fonts.mono}`;
    g.fillStyle = "rgba(236,235,230,.6)";
    g.fillText(`SELECT * FROM ${labels.table};`, 120, 640);
    g.fillStyle = "rgba(236,235,230,.35)";
    g.fillText(`-- ${labels.rows}`, 120, 700);
    g.fillStyle = "rgba(236,235,230,.6)";
    g.font = `500 30px ${fonts.mono}`;
    g.fillText(labels.database.toLowerCase(), 120, 880);
  };
}

export function createHeroScene(options: HeroSceneOptions): HeroScene {
  const { container, labels, fonts, reducedMotion } = options;

  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(7.2, 6.4, 8.4);
  camera.lookAt(0, 0.15, 0);

  scene.add(new HemisphereLight(0xffffff, 0xcfc9bd, 1.6));
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(3.5, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -4,
    right: 4,
    top: 4,
    bottom: -4,
    near: 1,
    far: 25,
  });
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const rim = new DirectionalLight(0xbcd0ff, 0.8);
  rim.position.set(-6, 3, -4);
  scene.add(rim);

  const groundMaterial = new ShadowMaterial({ opacity: COLORS.light.shadow });
  const ground = new Mesh(new PlaneGeometry(30, 30), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.35;
  ground.receiveShadow = true;
  scene.add(ground);

  const textures: CanvasTexture[] = [];
  const makeTexture = (draw: Draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = TEXTURE_SIZE;
    draw(canvas.getContext("2d")!);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(texture);
    return texture;
  };

  const slabGeometry = new RoundedBoxGeometry(
    SLAB.width,
    SLAB.height,
    SLAB.width,
    4,
    0.09,
  );
  const faceGeometry = new PlaneGeometry(SLAB.width * 0.9, SLAB.width * 0.9);
  const layerDefs = [
    { key: "database", draw: drawDatabase(fonts, labels), roughness: 0.55 },
    {
      key: "api",
      draw: drawApi(fonts, labels.api.toLowerCase()),
      roughness: 0.55,
    },
    {
      key: "ui",
      draw: drawInterface(fonts, labels.ui.toLowerCase()),
      roughness: 0.42,
    },
  ] as const;

  const stack = new Group();
  scene.add(stack);
  const layers = layerDefs.map((def, index) => {
    const group = new Group();
    const material = new MeshStandardMaterial({
      color: COLORS.light[def.key],
      roughness: def.roughness,
    });
    const slab = new Mesh(slabGeometry, material);
    slab.castShadow = slab.receiveShadow = true;
    slab.userData.layer = index;
    const faceMaterial = new MeshStandardMaterial({
      map: makeTexture(def.draw),
      transparent: true,
      roughness: 0.6,
    });
    const face = new Mesh(faceGeometry, faceMaterial);
    face.rotation.x = -Math.PI / 2;
    face.position.y = SLAB.height / 2 + 0.002;
    group.add(slab, face);
    stack.add(group);
    return { group, slab, material, faceMaterial, key: def.key };
  });

  const setTheme = (theme: Theme) => {
    const palette = COLORS[theme];
    layers.forEach((layer) => layer.material.color.set(palette[layer.key]));
    groundMaterial.opacity = palette.shadow;
  };
  setTheme(options.theme);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = w < 520 ? 1.3 : 1;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // Interação: inclinação pelo ponteiro, arrastar para girar (com inércia),
  // aproximar o cursor afasta as camadas e destaca a camada sob ele.
  const pointer = new Vector2();
  const pointerNdc = new Vector2(9, 9);
  const raycaster = new Raycaster();
  let motion = initialMotion(layers.length);
  let hoverTarget = 0;
  let dragX: number | null = null;
  let pinned = -1;
  let highlighted = -1;

  const onMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
    );
    pointerNdc.set(pointer.x, -pointer.y);
    if (dragX !== null) {
      motion = dragMotion(motion, event.clientX - dragX);
      dragX = event.clientX;
    }
  };
  const onEnter = () => (hoverTarget = 1);
  const onLeave = () => {
    hoverTarget = 0;
    pointer.set(0, 0);
    pointerNdc.set(9, 9);
    dragX = null;
  };
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return; // no toque, a página rola
    dragX = event.clientX;
    container.setPointerCapture(event.pointerId);
  };
  const onUp = () => (dragX = null);
  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerenter", onEnter);
  container.addEventListener("pointerleave", onLeave);
  container.addEventListener("pointerdown", onDown);
  container.addEventListener("pointerup", onUp);

  const startedAt = performance.now();
  let frame = 0;
  let active = false;
  let lastFrame = 0;

  const render = (now: number) => {
    frame = requestAnimationFrame(render);
    const dt = frameDelta(lastFrame || now, now);
    lastFrame = now;
    const t = (now - startedAt) / 1000;
    const scroll = options.scrollProgress();

    let next = pinned;
    if (next < 0 && hoverTarget > 0) {
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.intersectObjects(layers.map((l) => l.slab))[0];
      next = hit ? (hit.object.userData.layer as number) : -1;
    }
    if (next !== highlighted) {
      highlighted = next;
      options.onHighlight(next);
      container.style.cursor = next >= 0 ? "pointer" : "";
    }

    motion = stepMotion(
      motion,
      {
        dragging: dragX !== null,
        hoverTarget: pinned >= 0 ? 1 : hoverTarget,
        pointerX: pointer.x,
        pointerY: pointer.y,
        highlighted,
        autoSpin: !reducedMotion,
      },
      dt,
    );
    const { hover } = motion;
    stack.rotation.y = motion.spin + motion.tiltX * 0.25;
    stack.rotation.x = motion.tiltY * 0.08;
    stack.position.y = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.05;

    const gap = 0.1 + hover * 0.42 + scroll * 1.1;
    layers.forEach((layer, i) => {
      const intro = reducedMotion
        ? 1
        : easeOutQuart(clamp((t - 0.3 - i * 0.16) / 1.1));
      layer.group.position.y =
        (i - 1) * (SLAB.height + gap) +
        motion.lifts[i] +
        (1 - intro) * (4 + i * 1.2);
      layer.group.rotation.y =
        (i - 1) * (0.06 * hover + 0.25 * scroll) + (1 - intro) * 0.6;
      layer.faceMaterial.opacity = intro;
    });
    renderer.render(scene, camera);
  };

  return {
    setActive(next) {
      if (next === active) return;
      active = next;
      if (active) {
        lastFrame = 0; // retoma sem saltar o tempo em que ficou parada
        frame = requestAnimationFrame(render);
      } else cancelAnimationFrame(frame);
    },
    setTheme,
    setPinned(layer) {
      pinned = layer;
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerenter", onEnter);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("pointerup", onUp);
      slabGeometry.dispose();
      faceGeometry.dispose();
      ground.geometry.dispose();
      groundMaterial.dispose();
      layers.forEach((l) => {
        l.material.dispose();
        l.faceMaterial.dispose();
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
