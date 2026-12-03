// Gera public/og.png (1200×630) a partir de HTML, com as fontes reais da marca.
// Uso: node scripts/generate-social-image.mjs (precisa de rede para as fontes).
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

const OUTPUT = fileURLToPath(new URL("../public/og.png", import.meta.url));

// Mesmas camadas isométricas da abertura (banco de dados, API, interface).
function slab(y, top, left, right) {
  const p = (pts) => pts.map((pt) => pt.join(",")).join(" ");
  const [cx, w, d, t] = [200, 150, 78, 20];
  return `<polygon points="${p([
    [cx - w, y],
    [cx, y + d],
    [cx, y + d + t],
    [cx - w, y + t],
  ])}" fill="${left}"/>
    <polygon points="${p([
      [cx, y + d],
      [cx + w, y],
      [cx + w, y + t],
      [cx, y + d + t],
    ])}" fill="${right}"/>
    <polygon points="${p([
      [cx, y - d],
      [cx + w, y],
      [cx, y + d],
      [cx - w, y],
    ])}" fill="${top}" stroke="#DCD9D1"/>`;
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&family=Martian+Mono:wdth,wght@75..112.5,400..500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#F4F3EF;color:#121211;font-family:Archivo,sans-serif;display:grid;grid-template-columns:1fr 440px;padding:64px 72px;position:relative}
.mono{font-family:"Martian Mono",monospace;font-size:20px;font-variation-settings:"wdth" 87;color:#646360}
.brand{font-weight:800;font-size:34px;font-variation-settings:"wdth" 112;letter-spacing:-.02em}
.dot{color:#2557E8}
h1{font-weight:850;font-variation-settings:"wdth" 125;font-size:104px;line-height:.9;letter-spacing:-.04em;margin:56px 0 28px}
h1 span{display:block;font-weight:300}
.rule{position:absolute;left:72px;right:72px;bottom:64px;border-top:1px solid #DCD9D1;padding-top:18px;display:flex;justify-content:space-between}
svg{align-self:center;margin-top:-40px}
</style></head><body>
<div>
  <div class="brand">GA<span class="dot">.</span></div>
  <h1>Guilherme<span>Aguiar<b class="dot">.</b></span></h1>
  <p class="mono">Software Developer</p>
</div>
<svg viewBox="0 0 400 400" width="440" height="440">
  <ellipse cx="200" cy="330" rx="165" ry="40" fill="#121211" opacity=".08"/>
  ${slab(270, "#1B1B19", "#0D0D0C", "#2A2926")}
  ${slab(200, "#2557E8", "#1A43BA", "#3A68EE")}
  ${slab(130, "#FBFAF7", "#DCD9D1", "#EBE8E1")}
</svg>
<div class="rule mono"><span>guilhermeaguiar-dev.vercel.app</span><span>Full-stack · Next.js · Java · Python</span></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUTPUT });
await browser.close();
console.log(`og.png gerada em ${OUTPUT}`);
