import type { SectorId } from "../../lib/data";

/** Line buildings on an 80 x 130 sheet that stand on y = 130. All are about the same height. */
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};

/** One style for each sector; `v` (0 to 2) varies it a little between companies. */
const styles: Record<SectorId, (v: number) => string[]> = {
  // Office tower
  business: (v) => [
    `M14 130V${28 + v * 4}H66V130`,
    `M${32 + v * 8} ${28 + v * 4}V14`,
    ...range(6).flatMap((r) => range(3 + (v % 2)).map((c) => box(21 + c * (v % 2 ? 11 : 15), 38 + v * 3 + r * 14, v % 2 ? 6 : 8, 7))),
  ],
  // Bank with columns
  finance: (v) => [
    `M6 ${54 - v * 3}L40 ${26 - v * 3}L74 ${54 - v * 3}Z`,
    box(10, 54 - v * 3, 60, 8),
    ...range(4 + (v % 2)).map((i) => box(14 + i * (v % 2 ? 11.75 : 15.5), 62 - v * 3, 5, 56 + v * 3)),
    box(6, 118, 68, 6),
    box(3, 124, 74, 6),
  ],
  // Frame going up beside a crane
  infrastructure: (v) => [
    `M10 130V${54 - v * 6}H46V130`,
    ...range(3).map((i) => `M10 ${73 + i * 19}H46`),
    ...range(3).map((i) => (i % 2 === v % 2 ? `M10 ${73 + i * 19}L46 ${92 + i * 19}` : `M46 ${73 + i * 19}L10 ${92 + i * 19}`)),
    "M58 130V28M66 130V28",
    ...range(6).map((i) => `M58 ${28 + i * 17}L66 ${45 + i * 17}`),
    "M18 28H76M62 14L18 28M62 14L76 28M62 14V28",
    `M28 28V${38 + v * 2}`,
  ],
  // Works with a sawtooth roof
  food: (v) => [
    "M6 130V66L22 48V66L38 48V66L54 48V130",
    `M58 130V${22 + v * 3}H70V130`,
    `M58 ${32 + v * 3}H70`,
    box(24, 104, 12, 26),
    ...range(3).map((i) => box(12 + i * 14, 78, 8, 12)),
  ],
  // School with a clock
  education: () => [
    "M6 130V72H24V46L40 24L56 46V72H74V130",
    "M35 53a5 5 0 1 0 10 0a5 5 0 1 0 -10 0",
    "M33 130V110a7 7 0 0 1 14 0V130",
    ...[12, 60].flatMap((x) => [82, 104].map((y) => box(x, y, 8, 12))),
    ...[30, 43].map((x) => box(x, 74, 7, 14)),
  ],
};

export const companyBuilding = (slug: string, sector: SectorId) => styles[sector](hash(slug) % 3);

/** The founder's building: the letters of the name choose its parts, so the same name always looks the same. */
export function founderBuilding(name: string): string[] {
  const key = name.trim().toLowerCase();
  if (!key) return [];
  let h = hash(key);
  const next = (n: number) => {
    const v = h % n;
    h = Math.floor(h / n);
    return v;
  };
  const half = 22 + next(4) * 3, l = 40 - half, r = 40 + half, w = half * 2;
  const top = 44 + next(4) * 4;
  const roof = [
    `M${l} ${top}V${top - 8}H${r}V${top}M40 ${top - 8}V22`,
    `M${l - 4} ${top}L40 24L${r + 4} ${top}`,
    `M${l} ${top}A${half} ${top - 24} 0 0 1 ${r} ${top}`,
    `M${l + 6} ${top}V${top - 11}H${r - 6}V${top}M${l + 13} ${top - 11}V${top - 21}H${r - 13}V${top - 11}`,
    `M${l} ${top}V26L${r} ${top}`,
    `M${l} ${top}L${l + w / 3} ${top - 18}V${top}L${l + (2 * w) / 3} ${top - 18}V${top}L${r} ${top - 18}V${top}`,
  ][next(6)];
  const cols = 2 + next(3), rows = 3 + next(2);
  const cw = (w - 12) / cols, rh = (102 - top - 6) / rows, ww = cw * 0.6, wh = rh * 0.6;
  const style = next(4);
  const windows = range(rows).flatMap((y) =>
    range(cols).map((x) => {
      const wx = l + 6 + x * cw + (cw - ww) / 2, wy = top + 7 + y * rh, mx = wx + ww / 2;
      if (style === 1) return `M${wx} ${wy + wh}V${wy + wh / 2}A${ww / 2} ${wh / 2} 0 0 1 ${wx + ww} ${wy + wh / 2}V${wy + wh}Z`;
      if (style === 2) return `M${wx} ${wy + wh / 2}A${ww / 2} ${wh / 2} 0 1 1 ${wx + ww} ${wy + wh / 2}A${ww / 2} ${wh / 2} 0 1 1 ${wx} ${wy + wh / 2}`;
      return box(wx, wy, ww, wh) + (style === 3 ? `M${mx} ${wy}V${wy + wh}` : "");
    })
  );
  const door = next(2) ? "M34 130V113a6 6 0 0 1 12 0V130" : "M32 130V108H48V130M40 108V130";
  return [`M${l} 130V${top}H${r}V130`, roof, ...windows, door];
}
