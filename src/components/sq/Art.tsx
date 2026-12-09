import { companies } from "@/lib/data";

export type ArtKind = "ledger" | "flows" | "timeline" | "globe" | "book" | "bowl" | "beams" | "grid" | "plane";

/** Hand-drawn line illustrations. Every stroke has pathLength=1 so CSS can draw it in. */
export function Art({ kind }: { kind: ArtKind }) {
  return (
    <svg viewBox="0 0 400 400" className="sq-art" aria-hidden="true" focusable="false">
      {drawings[kind]()}
    </svg>
  );
}

const P = (props: React.SVGProps<SVGPathElement> & { s?: number }) => {
  const { s = 0, style, ...rest } = props;
  return <path pathLength={1} style={{ ...style, ["--s" as string]: s }} {...rest} />;
};

const drawings: Record<ArtKind, () => React.ReactNode> = {
  ledger: () => (
    <>
      <P s={0} d="M104 92 L262 70 L292 284 L134 306 Z" />
      <P s={1} d="M128 110 L286 110 L286 326 L128 326 Z" />
      {[150, 174, 198, 222, 246].map((y, i) => (
        <P key={y} s={2 + i} d={`M152 ${y} H${i % 2 ? 238 : 262}`} />
      ))}
      <P s={7} d="M152 282 H204" />
      <P s={8} d="M306 300 a40 40 0 1 1 -0.1 0" />
      <P s={9} d="M288 300 l12 12 l22 -26" />
    </>
  ),
  flows: () => (
    <>
      <P s={0} d="M60 330 H350" />
      <P s={1} d="M60 330 V70" />
      <P s={2} d="M72 300 C120 296 140 250 178 238 S236 206 262 160 S316 100 342 86" />
      <P s={3} d="M318 80 L344 85 L336 110" />
      {[318, 302, 286].map((y, i) => (
        <P key={y} s={4 + i} d={`M92 ${y} a32 9 0 1 0 64 0 a32 9 0 1 0 -64 0`} />
      ))}
      <P s={7} d="M92 318 V286 M156 318 V286" />
      <P s={8} d="M200 330 V262 M240 330 V222 M280 330 V182" strokeDasharray="1 1" />
    </>
  ),
  timeline: () => {
    const years = Array.from({ length: 21 }, (_, i) => 2004 + i);
    const x = (y: number) => 50 + (y - 2004) * 15;
    const seen: Record<number, number> = {};
    return (
      <>
        <P s={0} d="M36 230 H366" />
        <P s={1} d="M356 222 L368 230 L356 238" />
        {years.map((y, i) => (
          <P key={y} s={1 + i * 0.2} d={`M${x(y)} 230 v${y % 5 === 4 ? 16 : 8}`} />
        ))}
        {companies.map((c, i) => {
          const n = (seen[c.year] = (seen[c.year] ?? 0) + 1);
          const cy = 230 - n * 24;
          return <P key={c.slug} s={3 + i * 0.4} d={`M${x(c.year) + 7} ${cy} a7 7 0 1 1 -0.1 0`} />;
        })}
        <P s={9} d="M50 150 C120 120 210 170 335 90" strokeDasharray="0.02 0.02" />
      </>
    );
  },
  globe: () => (
    <>
      <P s={0} d="M200 80 a120 120 0 1 1 -0.1 0" />
      <P s={1} d="M200 80 a48 120 0 1 1 -0.1 0" />
      <P s={2} d="M200 80 a90 120 0 1 1 -0.1 0" />
      <P s={3} d="M80 200 H320" />
      <P s={4} d="M92 146 C150 160 250 160 308 146" />
      <P s={5} d="M92 254 C150 240 250 240 308 254" />
      <P s={6} d="M236 184 C200 110 140 100 104 150" />
      <P s={7} d="M236 184 C270 230 290 250 292 278" />
      <P s={8} d="M236 184 a6 6 0 1 1 -0.1 0" />
      <P s={9} d="M104 150 a5 5 0 1 1 -0.1 0" />
      <P s={9} d="M292 278 a5 5 0 1 1 -0.1 0" />
    </>
  ),
  book: () => (
    <>
      <P s={0} d="M200 140 C170 118 120 112 76 122 V302 C120 292 170 298 200 320" />
      <P s={1} d="M200 140 C230 118 280 112 324 122 V302 C280 292 230 298 200 320" />
      <P s={2} d="M200 140 V320" />
      {[160, 188, 216, 244].map((y, i) => (
        <P key={y} s={3 + i} d={`M100 ${y - 6} C130 ${y - 12} 160 ${y - 8} 180 ${y}`} />
      ))}
      {[160, 188, 216].map((y, i) => (
        <P key={`r${y}`} s={5 + i} d={`M220 ${y} C240 ${y - 8} 270 ${y - 12} 300 ${y - 6}`} />
      ))}
      <P s={8} d="M200 56 V96 M180 76 H220 M186 62 L214 90 M214 62 L186 90" />
    </>
  ),
  bowl: () => (
    <>
      <P s={0} d="M96 214 H304 C304 276 262 312 200 312 S96 276 96 214 Z" />
      <P s={1} d="M70 330 H330" />
      <P s={2} d="M168 314 L160 330 M232 314 L240 330" />
      <P s={3} d="M150 188 c-16 -20 16 -30 0 -52 s16 -30 0 -52" />
      <P s={4} d="M200 188 c-16 -20 16 -30 0 -52 s16 -30 0 -52" />
      <P s={5} d="M250 188 c-16 -20 16 -30 0 -52 s16 -30 0 -52" />
      <P s={6} d="M120 236 C160 250 240 250 280 236" />
    </>
  ),
  beams: () => (
    <>
      <P s={0} d="M60 330 H340" />
      <P s={1} d="M100 330 V120 H160 V330" />
      <P s={2} d="M100 120 L160 180 M160 120 L100 180 M100 180 L160 240 M160 180 L100 240 M100 240 L160 300 M160 240 L100 300" />
      <P s={3} d="M130 120 V80 H330 V104" />
      <P s={4} d="M150 80 L190 120 M190 80 L230 120 M230 80 L270 120 M270 80 L310 120" />
      <P s={5} d="M300 104 V170" />
      <P s={6} d="M282 170 H318 V206 H282 Z" />
      <P s={7} d="M220 330 V260 H290 V330" />
    </>
  ),
  grid: () => (
    <>
      {companies.map((c, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const cx = 95 + col * 70;
        const cy = 95 + row * 70;
        return <P key={c.slug} s={i * 0.5} d={`M${cx + 22} ${cy} a22 22 0 1 1 -0.1 0`} />;
      })}
      <P s={8} d="M235 305 h70 M290 290 l15 15 l-15 15" />
    </>
  ),
  plane: () => (
    <>
      <P s={0} d="M70 220 L330 100 L250 320 L200 250 Z" />
      <P s={1} d="M200 250 L330 100" />
      <P s={2} d="M200 250 L196 300 L222 274" />
      <P s={3} d="M60 300 C110 300 120 250 160 262" strokeDasharray="0.03 0.03" />
      <P s={4} d="M40 140 C70 120 100 130 120 150" />
    </>
  ),
};
