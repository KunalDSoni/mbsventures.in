/** Canvas drawing for the AI page. Traced photo lines come from tools/ai-lines/trace.mjs, in 0-1000 units. */

export type Trace = { lines: number[][]; pins: number[] };
export type Traces = Record<string, Trace>;
type Point = [number, number];
type Ctx = CanvasRenderingContext2D;

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** Seconds each photo stays up. */
export const HOLD = 3.6;

/** Sizes a canvas to its box and clears it. Everything after this is in CSS pixels. */
export function begin(canvas: HTMLCanvasElement): [Ctx, number, number] | null {
  const ctx = canvas.getContext("2d");
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!ctx || !w || !h) return null;
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = ctx.lineCap = "round";
  return [ctx, w, h];
}

/** Adds one traced line to the path, up to `part` (0-1) of its length. */
function addLine(ctx: Ctx, l: number[], part: number, at: (x: number, y: number) => Point) {
  const n = l.length / 2 - 1;
  const end = n * part;
  ctx.moveTo(...at(l[0], l[1]));
  for (let i = 1; i <= Math.ceil(end); i++) {
    const f = Math.min(1, end - i + 1);
    ctx.lineTo(...at(mix(l[i * 2 - 2], l[i * 2], f), mix(l[i * 2 - 1], l[i * 2 + 1], f)));
  }
}

/** The round mark that shows where a line starts or ends. */
function pin(ctx: Ctx, x: number, y: number, s: number) {
  ctx.moveTo(x + s / 2, y);
  ctx.arc(x, y, s / 2, 0, TAU);
}

/** Opening picture: a reading line crosses the photo and its outlines light up behind it. */
export function drawScan(canvas: HTMLCanvasElement, trace: Trace, u: number) {
  const b = begin(canvas);
  if (!b) return;
  const [ctx, w, h] = b;
  // Match object-fit: cover on a 16:9 photo.
  const s = Math.max(w / 16, h / 9);
  const at = (x: number, y: number): Point => [w / 2 + (x / 1000 - 0.5) * 16 * s, h / 2 + (y / 1000 - 0.5) * 9 * s];
  const front = (u / 1.9) * 1.15;
  const out = clamp((HOLD - u) / 0.5);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.1;
  for (const l of trace.lines) {
    const age = front - l[0] / 1000;
    if (age <= 0) continue;
    ctx.globalAlpha = (0.24 + 0.6 * clamp(1 - age / 0.4)) * out;
    ctx.beginPath();
    addLine(ctx, l, clamp(age / 0.14), at);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.8 * out;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  for (let i = 0; i < trace.pins.length; i += 2) if (trace.pins[i] / 1000 < front) pin(ctx, ...at(trace.pins[i], trace.pins[i + 1]), 7);
  ctx.fill();
}

export type Flow = { x: number; y: number; to: number };
export type View = { rx: number; ry: number; shift: number; w: number; h: number };

/** Same projection as `perspective(1500px) rotateX() rotateY() translateZ()` in ai.css. */
function camera(v: View, cx: number, cy: number) {
  const a = (v.rx * Math.PI) / 180, b = (v.ry * Math.PI) / 180;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return (x: number, y: number, z: number): Point => {
    const x1 = x * cb + z * sb, z1 = z * cb - x * sb;
    const s = 1500 / (1500 - (y * sa + z1 * ca));
    return [cx + v.shift + x1 * s, cy + (y * ca - z1 * sa) * s];
  };
}

/**
 * The layers in front of the photo. Lines are traced on the photo itself, then lift off it toward the viewer,
 * leaving copies behind them and dotted wires back to the exact points they came from.
 */
export function drawLayers(
  canvas: HTMLCanvasElement,
  view: View,
  o: { trace?: Trace; u: number; data: number; flow: number; t: number; flows: Flow[]; nodes: string[]; font: string }
) {
  const b = begin(canvas);
  if (!b) return;
  const [ctx, cw, ch] = b;
  const { w, h } = view;
  const D = w * 0.24;
  // Finer lines and fewer labels on a phone.
  const small = w < 380, fine = small ? 0.62 : 1;
  const cam = camera(view, cw / 2, ch / 2);
  const lift = Math.min(ease(clamp((o.u - 0.55) / 1.1)), ease(clamp((HOLD - o.u) / 0.45)));

  const frame = (z: number, alpha: number) => {
    const r = 2, x = w / 2, y = h / 2;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (const [i, [px, py]] of ([[x - r, y - r], [-x + r, y - r], [-x + r, -y + r], [x - r, -y + r]] as Point[]).entries())
      for (let k = 0; k <= 6; k++) {
        const a = ((i + k / 6) * Math.PI) / 2;
        ctx.lineTo(...cam(px + Math.cos(a) * r, py + Math.sin(a) * r, z));
      }
    ctx.closePath();
    ctx.stroke();
  };
  ctx.strokeStyle = ctx.fillStyle = "#fff";
  ctx.lineWidth = 1;
  frame(D * 0.56, 0.16);
  frame(D * 0.78, 0.28);
  ctx.lineWidth = 1.2;
  frame(D, 0.95);

  const art = 1 - o.data;
  if (o.trace && art > 0.01) {
    const { lines, pins } = o.trace;
    const at = (z: number) => (x: number, y: number) => cam((x / 1000 - 0.5) * w, (y / 1000 - 0.5) * h, z);
    const fade = clamp((HOLD - o.u) / 0.25) * art;
    for (const [f, alpha] of [[0.3, 0.1], [0.55, 0.15], [0.78, 0.22], [1, 0.95]]) {
      if (f < 1 && lift < 0.05) continue;
      const to = at(D * lift * f);
      ctx.globalAlpha = alpha * fade;
      ctx.lineWidth = (f === 1 ? 1.15 : 0.8) * fine;
      ctx.beginPath();
      for (const l of lines) {
        const part = clamp((o.u - (l[0] / 1000) * 0.6) / 0.35);
        if (part > 0) addLine(ctx, l, part, to);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    ctx.setLineDash([1, 4]);
    ctx.globalAlpha = 0.7 * fade;
    ctx.beginPath();
    for (let i = 0; i < pins.length; i += 2) {
      ctx.moveTo(...at(0)(pins[i], pins[i + 1]));
      ctx.lineTo(...at(D * lift)(pins[i], pins[i + 1]));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = fade * clamp(o.u / 0.8);
    ctx.beginPath();
    for (let i = 0; i < pins.length; i += 2) pin(ctx, ...at(D * lift)(pins[i], pins[i + 1]), 6 * fine);
    ctx.fill();
  }

  if (o.flow <= 0) return;
  // Each company's bar flows to its sector, and the sectors meet at one open place.
  const curve = (a: number[], z: number[], part: number, alpha: number, phase: number) => {
    const c1 = [mix(a[0], z[0], 0.45), a[1], mix(a[2], z[2], 0.45)], c2 = [mix(a[0], z[0], 0.55), z[1], mix(a[2], z[2], 0.55)];
    const p = (t: number) => {
      const s = 1 - t;
      const k = (i: number) => s * s * s * a[i] + 3 * s * s * t * c1[i] + 3 * s * t * t * c2[i] + t * t * t * z[i];
      return cam(k(0), k(1), k(2));
    };
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) ctx.lineTo(...p((i / 22) * part));
    ctx.stroke();
    if (part < 1) return;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(...p((o.t * 0.3 + phase) % 1), 1.8, 0, TAU);
    ctx.fill();
  };
  const node = (i: number) => [w * 0.52, (0.12 + (0.76 * i) / (o.nodes.length - 1) - 0.5) * h, D];
  const goal = [w * (small ? 0.6 : 0.68), 0, D * 1.5], box = small ? 15 : 22;
  const one = clamp(o.flow / 0.6), two = clamp((o.flow - 0.55) / 0.45);
  ctx.lineWidth = 1.3 * fine;
  o.flows.forEach((f, i) => curve([(f.x - 0.5) * w, (f.y - 0.5) * h, 0], node(f.to), ease(clamp(one * 1.6 - i * 0.045)), 0.75, i * 0.37));
  o.nodes.forEach((name, i) => {
    if (two > 0) curve(node(i), goal, ease(two), 0.95, i * 0.21);
    const [x, y] = cam(node(i)[0], node(i)[1], node(i)[2]);
    ctx.globalAlpha = one;
    ctx.beginPath();
    pin(ctx, x, y, 8 * fine);
    ctx.fill();
    if (small) return;
    ctx.font = `11px ${o.font}`;
    ctx.textAlign = "center";
    ctx.fillText(name, x, y - 11);
  });
  if (two > 0.9) {
    const [x, y] = cam(goal[0], goal[1], goal[2]);
    ctx.globalAlpha = (two - 0.9) * 10;
    ctx.fillStyle = "#c0302d";
    ctx.beginPath();
    ctx.arc(x, y, box * 1.15, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -o.t * 12;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fff";
    ctx.font = `${box * 0.77}px ${o.font}`;
    ctx.textAlign = "center";
    ctx.fillText("AI", x, y + box * 0.27);
  }
}

/** A cable-stayed bridge after Mumbai's Sea Link, built line by line. `p` is how much is up, 0 to 1. */
export function drawBridge(canvas: HTMLCanvasElement, p: number, t: number, turn: number, tilt: number) {
  const b = begin(canvas);
  if (!b) return;
  const [ctx, w, h] = b;
  const k = Math.min(w / 12.6, h / 8.6);
  const ca = Math.cos(tilt), sa = Math.sin(tilt), cb = Math.cos(turn), sb = Math.sin(turn);
  const at = (x: number, y: number, z: number): Point => {
    const x1 = x * cb + z * sb, z1 = z * cb - x * sb;
    const s = 17 / (17 - (z1 * ca + y * sa));
    return [w / 2 + x1 * s * k, h * 0.66 - (y * ca - z1 * sa) * s * k];
  };
  const seg = (a: number[], z: number[], part: number) => {
    if (part <= 0) return;
    ctx.moveTo(...at(a[0], a[1], a[2]));
    ctx.lineTo(...at(mix(a[0], z[0], part), mix(a[1], z[1], part), mix(a[2], z[2], part)));
  };
  const step = (from: number, len: number) => ease(clamp((p - from) / len));
  ctx.strokeStyle = ctx.fillStyle = "#f0ede8";

  // Water: dotted ripples.
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  ctx.setLineDash([1, 5]);
  ctx.beginPath();
  for (let r = -4; r <= 4; r++) {
    const e = 5.6 * step(0, 0.4);
    for (let i = 0; i <= 40; i++) {
      const x = -e + (i / 40) * e * 2;
      const q = at(x, -1.5 + 0.07 * Math.sin(x * 1.7 + r * 1.3 + t * 0.9), r * 0.62);
      if (i) ctx.lineTo(...q);
      else ctx.moveTo(...q);
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Tower: four legs that lean in to a pair of tips, with cross beams.
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.5;
  const leg = (y: number, x: number, z: number) => {
    const f = (y + 1.5) / 6.7;
    return [x * mix(0.62, 0.09, f), y, z * (0.42 + mix(0.85, 0.06, f))];
  };
  const up = mix(-1.5, 5.2, step(0.08, 0.35));
  ctx.beginPath();
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    seg(leg(-1.5, x, z), leg(up, x, z), 1);
    const slim = (y: number) => { const [a, , c] = leg(y, x, z); return [a * 0.72, y, c + z * 0.13]; };
    seg(slim(-1.5), slim(up), 1);
  }
  for (const y of [-0.9, 0, 1.6, 3.2, 4.6, 5.2]) if (up >= y) {
    for (const z of [-1, 1]) seg(leg(y, -1, z), leg(y, 1, z), 1);
    if (y < 1) for (const x of [-1, 1]) seg(leg(y, x, -1), leg(y, x, 1), 1);
  }
  ctx.stroke();

  // Decks and piers.
  const run = 5.6 * step(0.2, 0.4);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (const z of [-0.98, -0.2, 0.2, 0.98]) for (const y of [0, -0.17]) seg([-run, y, z], [run, y, z], 1);
  for (let x = -5.4; x <= 5.4; x += 0.45) if (Math.abs(x) < run) for (const z of [-1, 1]) seg([x, 0, z * 0.2], [x, 0, z * 0.98], 1);
  for (const x of [-4.8, -3, 3, 4.8]) if (Math.abs(x) < run) for (const z of [-0.6, 0.6]) {
    seg([x - 0.13, -0.17, z], [x - 0.13, -1.5, z], 1);
    seg([x + 0.13, -0.17, z], [x + 0.13, -1.5, z], 1);
    seg([x - 0.34, -1.5, z], [x + 0.34, -1.5, z], 1);
  }
  ctx.stroke();

  // Cables, strung outward from the tower one pair at a time.
  ctx.lineWidth = 0.9;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  const ends: number[][] = [];
  for (let i = 0; i < 17; i++) {
    const part = step(0.42 + i * 0.022, 0.18);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const end = [x * (0.75 + i * 0.285), 0, z * 0.98];
      seg(leg(2.5 + i * 0.155, x, z), end, part);
      if (part === 1 && i % 4 === 0) ends.push(end);
    }
  }
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.beginPath();
  for (const e of ends) pin(ctx, ...at(e[0], e[1], e[2]), 7);
  if (up >= 5.2) for (const z of [-1, 1]) pin(ctx, ...at(0, 5.2, z * 0.48), 9);
  ctx.fill();
  // Traffic.
  if (p >= 1)
    for (let i = 0; i < 14; i++) {
      const way = i % 2 ? 1 : -1;
      const x = ((((i * 1.73 + t * (0.5 + (i % 3) * 0.12)) % 11) + 11) % 11 - 5.5) * way;
      ctx.beginPath();
      ctx.arc(...at(x, 0.06, way * (0.42 + (i % 3) * 0.16)), 2, 0, TAU);
      ctx.fill();
    }
}
