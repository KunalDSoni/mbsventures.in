// Builds the downloadable proposal PDFs from the "Lai Rod Nam" design pages.
// Pages live in design/{en,th}/*.dc.html next to this script (copies of the Claude
// design canvas artboards); /_blob/<id> image URLs resolve through design/assets.json
// (paths relative to this folder). PDFs are written to public/oring-india-proposal/pdf.
// Usage, from web/:  node tools/oring-india-proposal/build-design-pdf.mjs
// (needs puppeteer-core + Chrome)
// Preview only:      node tools/oring-india-proposal/build-design-pdf.mjs --html <dir>
// (writes book-en.html / book-th.html to <dir> to open in a browser; no PDFs touched)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../public/oring-india-proposal');
const dir = path.join(here, 'design');
const assets = JSON.parse(fs.readFileSync(path.join(dir, 'assets.json'), 'utf8'));
const order = ['Main', 'P01b-Figures', 'P02-Letter', 'P03-Partner', 'P04-Group', 'P05-Opportunity', 'P06-Model', 'P07-Stores',
  'P08-Formats', 'P09-Economics', 'P10-Academy', 'P11-Batches', 'P12-Thailand', 'P13-Terms', 'P14-Next'];

const blob = h => h.replace(/\/_blob\/([0-9a-f]+)/g, (m, id) => {
  if (!assets[id]) throw new Error('unknown asset ' + id);
  return 'file://' + path.join(here, assets[id]);
});

// Print margins: 0.8in on every side (96px = 1in). Each page design is
// scaled to fit inside them, and the margin is painted in the colours found along the
// design's own edges, so a coloured page stays coloured to the paper edge (no white frame).
const MARGIN = { left: 76.8, top: 76.8, right: 76.8, bottom: 76.8 };
const W = 1123, H = 794;
const SCALE = Math.min((W - MARGIN.left - MARGIN.right) / W, (H - MARGIN.top - MARGIN.bottom) / H);
// A4 and the designs differ slightly in shape, so one pair of margins ends up a little wider;
// centre the design in the margin box so opposite margins always match.
const OFFSET = {
  left: MARGIN.left + (W - MARGIN.left - MARGIN.right - W * SCALE) / 2,
  top: MARGIN.top + (H - MARGIN.top - MARGIN.bottom - H * SCALE) / 2,
};

// Runs in the page: samples the colour just inside each design edge and paints the
// four margin strips to match (hard-stop gradients, so split-colour edges line up).
function paintMargins(M, S, W, H) {
  const bg = el => {
    for (; el && el.nodeType === 1; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) continue;
      const c = cs.backgroundColor;
      if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c;
    }
    return '#FBF6EE';
  };
  const STEP = 8, IN = 2;
  for (const sheet of document.querySelectorAll('.sheet')) {
    const dc = sheet.querySelector(':scope > x-dc');
    const at = (dx, dy) => {
      const r = dc.getBoundingClientRect();
      let x = r.left + dx * S, y = r.top + dy * S;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) {
        scrollBy(x - innerWidth / 2, y - innerHeight / 2);
        const r2 = dc.getBoundingClientRect(); x = r2.left + dx * S; y = r2.top + dy * S;
      }
      return bg(document.elementFromPoint(x, y));
    };
    // samples along an edge: [{pos (design px), colour}]
    const edge = (fixed, horiz) => {
      const len = horiz ? W : H, out = [];
      for (let t = IN; t <= len - IN; t += STEP) out.push([t, horiz ? at(t, fixed) : at(fixed, t)]);
      out.push([len - IN, horiz ? at(len - IN, fixed) : at(fixed, len - IN)]);
      return out;
    };
    // gradient across a strip; offset = where the design starts along it, size = strip length
    const grad = (samples, dir, offset, size) => {
      const stops = [];
      let prev = null;
      samples.forEach(([t, c], i) => {
        const a = i === 0 ? 0 : offset + ((samples[i - 1][0] + t) / 2) * S;
        if (c !== prev) { if (prev) stops.push(`${prev} ${a}px`); stops.push(`${c} ${a}px`); prev = c; }
      });
      stops.push(`${prev} ${size}px`);
      return `linear-gradient(${dir}, ${stops.join(', ')})`;
    };
    const strip = (css, image) => {
      const d = document.createElement('div');
      d.className = 'margin';
      d.style.cssText = css + `;background:${image}`;
      sheet.appendChild(d);
    };
    const dw = W * S, dh = H * S;
    const L = edge(IN, false), R = edge(W - IN, false), T = edge(IN, true), B = edge(H - IN, true);
    // paper colour = the commonest edge colour, so any sub-pixel seam between strips matches
    const count = {};
    for (const [, c] of [...L, ...R, ...T, ...B]) count[c] = (count[c] || 0) + 1;
    sheet.style.background = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
    // strips sit on top and overlap the design by 1px, hiding the anti-aliased hairline at its scaled edge
    const o = 1;
    strip(`left:${M.left}px;top:0;width:${dw}px;height:${M.top + o}px`, grad(T, 'to right', 0, dw));
    strip(`left:${M.left}px;top:${M.top + dh - o}px;width:${dw}px;bottom:0`, grad(B, 'to right', 0, dw));
    strip(`left:0;top:0;width:${M.left + o}px;height:${H}px`, grad(L, 'to bottom', M.top, H));
    strip(`left:${M.left + dw - o}px;top:0;right:0;height:${H}px`, grad(R, 'to bottom', M.top, H));
  }
  scrollTo(0, 0);
  document.documentElement.dataset.margins = 'done';
}

function book(lang, { preview = false } = {}) {
  const parts = order.map(n => {
    const src = fs.readFileSync(path.join(dir, lang, n + '.dc.html'), 'utf8');
    const m = src.match(/<x-dc>([\s\S]*?)<\/x-dc>/);
    if (!m) throw new Error('no <x-dc> in ' + n);
    return '<section class="sheet"><x-dc>' + blob(m[1]) + '</x-dc></section>';
  });
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>O Ring India proposal (${lang.toUpperCase()})</title><style>
@page{size:${W}px ${H}px;margin:0}
html,body{margin:0;padding:0}
helmet{display:none}
x-dc{display:block}
.sheet{position:relative;width:${W}px;height:${H}px;overflow:hidden;break-after:page;background:#FBF6EE}
/* zoom (not transform) keeps print layout exact; zoom also scales left/top, hence the division */
.sheet>x-dc{position:absolute;left:${(OFFSET.left / SCALE).toFixed(3)}px;top:${(OFFSET.top / SCALE).toFixed(3)}px;width:${W}px;height:${H}px;overflow:hidden;zoom:${SCALE.toFixed(4)}}
.sheet>.margin{position:absolute}
.sheet:last-child{break-after:auto}
${preview ? 'body{background:#555}.sheet{margin:24px auto;box-shadow:0 4px 20px rgba(0,0,0,.4)}' : ''}
</style></head><body>${parts.join('\n')}
<script>addEventListener('load', () => document.fonts.ready.then(() =>
  (${paintMargins.toString()})(${JSON.stringify(OFFSET)}, ${SCALE}, ${W}, ${H})));</script>
</body></html>`;
}

const htmlOut = process.argv.indexOf('--html');
if (htmlOut > -1) {
  const outDir = path.resolve(process.argv[htmlOut + 1] || '.');
  for (const lang of ['en', 'th']) {
    const f = path.join(outDir, `book-${lang}.html`);
    fs.writeFileSync(f, book(lang, { preview: true }));
    console.log('wrote', f);
  }
  process.exit(0);
}

const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H });
for (const lang of ['en', 'th']) {
  const tmp = path.join(dir, `.book-${lang}.html`);
  fs.writeFileSync(tmp, book(lang));
  await page.goto('file://' + tmp, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.documentElement.dataset.margins === 'done');
  const out = path.join(site, 'pdf', `O-Ring-India-Proposal-${lang.toUpperCase()}.pdf`);
  await page.pdf({ path: out, width: W + 'px', height: H + 'px', printBackground: true, preferCSSPageSize: true });
  fs.unlinkSync(tmp);
  console.log('wrote', out);
}
await browser.close();
