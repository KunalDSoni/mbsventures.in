// Traces the AI page's photos into line drawings: node tools/ai-lines/trace.mjs [preview.png]
// Writes public/ai/lines.json. Each photo has `lines` (flat x,y lists) and `pins` (strong corners), in 0-1000 units.
import { chromium } from "@playwright/test";
import fs from "node:fs";

const DIR = "public/ai";
/** name: [trace width, points to keep, blur] */
const JOBS = {
  "atal-bridge-w": [520, 1500, 1.8],
  "port-w": [520, 1500, 1.9], "robots-w": [520, 1500, 1.8], "coast-road-w": [520, 1500, 1.9], "sealink-w": [560, 1300, 1.4],
  "robot-blue-w": [520, 1500, 1.8], "building-dusk-w": [560, 1500, 1.5], "sealink-night-w": [560, 1300, 1.5],
  "robots-s": [320, 700, 1.7], "port-s": [320, 700, 1.9], "sealink-s": [320, 700, 1.5],
};

function trace(img, W, budget, sigma) {
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.filter = `blur(${sigma}px)`;
  x.drawImage(img, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data;
  const at = (i, j) => j * W + i;
  const mag = new Float32Array(W * H), ang = new Float32Array(W * H);
  // Strongest of the three colour channels, so shapes that differ only in colour still get an edge.
  for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
    for (let k = 0; k < 3; k++) {
      const p = (a, b) => d[at(i + a, j + b) * 4 + k];
      const gx = p(1, -1) + 2 * p(1, 0) + p(1, 1) - p(-1, -1) - 2 * p(-1, 0) - p(-1, 1);
      const gy = p(-1, 1) + 2 * p(0, 1) + p(1, 1) - p(-1, -1) - 2 * p(0, -1) - p(1, -1);
      const m = Math.hypot(gx, gy);
      if (m > mag[at(i, j)]) { mag[at(i, j)] = m; ang[at(i, j)] = Math.atan2(gy, gx); }
    }
  }
  const sorted = [...mag].filter((v) => v > 4).sort((a, b) => a - b);
  const hi = sorted[Math.floor(sorted.length * 0.86)], lo = sorted[Math.floor(sorted.length * 0.68)];
  // Thin each edge to its ridge.
  const ridge = new Uint8Array(W * H);
  for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
    const m = mag[at(i, j)];
    if (m < lo) continue;
    const a = ((Math.round(ang[at(i, j)] / (Math.PI / 4)) % 4) + 4) % 4;
    const [u, v] = [[1, 0], [1, 1], [0, 1], [-1, 1]][a];
    if (m >= mag[at(i + u, j + v)] && m > mag[at(i - u, j - v)]) ridge[at(i, j)] = m >= hi ? 2 : 1;
  }
  // Follow ridges into lines, always taking the neighbour that bends least.
  const N = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
  const used = new Uint8Array(W * H);
  const walk = (i, j) => {
    const out = [];
    let dx = 0, dy = 0;
    for (;;) {
      let best = null, score = -9;
      for (const [u, v] of N) {
        const q = at(i + u, j + v);
        if (!ridge[q] || used[q]) continue;
        const s = (u * dx + v * dy) / (Math.hypot(u, v) * (Math.hypot(dx, dy) || 1));
        if (s > score) { score = s; best = [u, v]; }
      }
      if (!best || (out.length > 3 && score < -0.2)) return out;
      i += best[0]; j += best[1];
      dx = dx * 0.6 + best[0]; dy = dy * 0.6 + best[1];
      used[at(i, j)] = 1;
      out.push([i, j]);
    }
  };
  let lines = [];
  for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
    if (ridge[at(i, j)] !== 2 || used[at(i, j)]) continue;
    used[at(i, j)] = 1;
    const a = walk(i, j), b = walk(i, j);
    const l = [...b.reverse(), [i, j], ...a];
    if (l.length > W * 0.035) lines.push(l);
  }
  const smooth = (l) => l.map((p, i) => (i && i < l.length - 1 ? [(l[i - 1][0] + 2 * p[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * p[1] + l[i + 1][1]) / 4] : p));
  const thin = (l, e) => {
    const [a, b] = [l[0], l[l.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let far = 0, at = 0;
    l.forEach((p, i) => {
      if (!i || i === l.length - 1) return;
      const h = L < 2 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L;
      if (h > far) { far = h; at = i; }
    });
    return far < e || l.length < 3 ? [a, b] : [...thin(l.slice(0, at + 1), e).slice(0, -1), ...thin(l.slice(at), e)];
  };
  lines.sort((a, b) => b.length - a.length);
  const kept = [], corners = [];
  let n = 0;
  for (const l of lines) {
    const t = thin(smooth(smooth(l)), 0.75);
    if ((n += t.length) > budget) break;
    kept.push(t.flatMap(([a, b]) => [Math.round((a / W) * 1000), Math.round((b / H) * 1000)]));
    t.forEach((p, i) => {
      if (!i || i === t.length - 1) return;
      const a = Math.atan2(p[1] - t[i - 1][1], p[0] - t[i - 1][0]), b = Math.atan2(t[i + 1][1] - p[1], t[i + 1][0] - p[0]);
      const turn = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
      corners.push([p[0] / W, p[1] / H, turn * mag[at(Math.round(p[0]), Math.round(p[1]))]]);
    });
  }
  // The sharpest corners, spread over the picture.
  corners.sort((a, b) => b[2] - a[2]);
  const pins = [];
  for (const [a, b] of corners) {
    if (a < 0.04 || a > 0.96 || b < 0.06 || b > 0.94) continue;
    if (pins.every(([u, v]) => Math.hypot(u - a, v - b) > 0.13)) pins.push([a, b]);
    if (pins.length === 24) break;
  }
  return { lines: kept, pins: pins.flatMap(([a, b]) => [Math.round(a * 1000), Math.round(b * 1000)]) };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1560, height: 1200 } });
const out = {};
for (const [name, [w, budget, sigma]] of Object.entries(JOBS)) {
  await page.setContent(`<img src="data:image/webp;base64,${fs.readFileSync(`${DIR}/${name}.webp`).toString("base64")}">`);
  await page.waitForFunction(() => document.images[0].complete);
  out[name] = await page.evaluate(`(${trace})(document.images[0], ${w}, ${budget}, ${sigma})`);
  console.log(name, out[name].lines.length, "lines", out[name].pins.length / 2, "pins");
}
fs.writeFileSync(`${DIR}/lines.json`, JSON.stringify(out));
console.log(Math.round(fs.statSync(`${DIR}/lines.json`).size / 1024), "KB");

if (process.argv[2]) {
  const svg = ([k, v]) => {
    const h = k.endsWith("-w") ? 562 : 1000;
    const path = (l) => "M" + l.reduce((s, n, i) => s + (i % 2 ? `${(n * h) / 1000} ` : `${n},`), "");
    const pins = v.pins.map((n, i) => (i % 2 ? "" : `<circle cx="${n}" cy="${(v.pins[i + 1] * h) / 1000}" r="6" fill="#f55"/>`)).join("");
    return `<svg width="${k.endsWith("-w") ? 510 : 280}" viewBox="0 0 1000 ${h}" style="background:#000;margin:4px"><path d="${v.lines.map(path).join("")}" fill="none" stroke="#fff" stroke-width="2"/>${pins}</svg>`;
  };
  await page.setContent(`<body style="margin:0;background:#333">${Object.entries(out).map(svg).join("")}`);
  await page.screenshot({ path: process.argv[2], fullPage: true });
}
await browser.close();
