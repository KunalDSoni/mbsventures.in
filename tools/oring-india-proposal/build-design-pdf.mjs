// Builds the downloadable proposal PDFs from the "Lai Rod Nam" design pages.
// Pages live in design/{en,th}/*.dc.html next to this script (copies of the Claude
// design canvas artboards); /_blob/<id> image URLs resolve through design/assets.json
// (paths relative to this folder). PDFs are written to public/oring-india-proposal/pdf.
// Usage, from web/:  node tools/oring-india-proposal/build-design-pdf.mjs
// (needs puppeteer-core + Chrome)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../public/oring-india-proposal');
const dir = path.join(here, 'design');
const assets = JSON.parse(fs.readFileSync(path.join(dir, 'assets.json'), 'utf8'));
const order = ['Main', 'P01b-Figures', 'P02-Letter', 'P03-Partner', 'P04-Group', 'P05-Opportunity', 'P06-Model', 'P07-Stores',
  'P08-Formats', 'P09-Economics', 'P10-Academy', 'P11-Batches', 'P12-Thailand', 'P13-Terms', 'P14-Next'];

// Page designs are 1123x794 (A4 landscape at 96dpi); fit them inside the margins.
const MARGIN = { left: 144, top: 96, right: 96, bottom: 96 };
const SCALE = Math.min((1123 - MARGIN.left - MARGIN.right) / 1123, (794 - MARGIN.top - MARGIN.bottom) / 794).toFixed(4);

const blob = h => h.replace(/\/_blob\/([0-9a-f]+)/g, (m, id) => {
  if (!assets[id]) throw new Error('unknown asset ' + id);
  return 'file://' + path.join(here, assets[id]);
});

function book(lang) {
  const parts = order.map(n => {
    const src = fs.readFileSync(path.join(dir, lang, n + '.dc.html'), 'utf8');
    const m = src.match(/<x-dc>([\s\S]*?)<\/x-dc>/);
    if (!m) throw new Error('no <x-dc> in ' + n);
    return '<section class="sheet"><x-dc>' + blob(m[1]) + '</x-dc></section>';
  });
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
@page{size:1123px 794px;margin:0}
html,body{margin:0;padding:0}
helmet{display:none}
x-dc{display:block}
/* Paper margins: 1.5in left, 1in top/right/bottom (96px = 1in). Each page design is
   scaled down to fit inside them; the leftover width goes to the right margin. */
.sheet{position:relative;width:1123px;height:794px;overflow:hidden;background:#fff;break-after:page}
.sheet>x-dc{position:absolute;left:${MARGIN.left}px;top:${MARGIN.top}px;width:1123px;height:794px;overflow:hidden;transform:scale(${SCALE});transform-origin:0 0}
.sheet:last-child{break-after:auto}
</style></head><body>${parts.join('\n')}</body></html>`;
}

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage();
await page.setViewport({ width: 1123, height: 794 });
for (const lang of ['en', 'th']) {
  const tmp = path.join(dir, `.book-${lang}.html`);
  fs.writeFileSync(tmp, book(lang));
  await page.goto('file://' + tmp, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(site, 'pdf', `O-Ring-India-Proposal-${lang.toUpperCase()}.pdf`);
  await page.pdf({ path: out, width: '1123px', height: '794px', printBackground: true, preferCSSPageSize: true });
  fs.unlinkSync(tmp);
  console.log('wrote', out);
}
await browser.close();
