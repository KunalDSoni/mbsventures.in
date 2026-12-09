// Build the proposal PDFs (EN + TH) from index.html as an A4-landscape deck.
// Each page is one "slide": its blocks are cloned into a fixed A4 sheet and only
// shrunk (CSS zoom) when they would overflow. Styled like the LOI ("Ceremony"):
// double red frame with diamond corners, Cormorant Garamond + Jost, running
// header, "Confidential" and a roman folio.
// Needs Google Chrome and puppeteer-core. From web/:
//   npm i --no-save puppeteer-core && node tools/oring-india-proposal/build-pdf.mjs
import puppeteer from 'puppeteer-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public/oring-india-proposal');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = process.argv[3] || path.join(ROOT, 'pdf');

// [section selector, child selectors inside its .wrap (null = all), extra class]
const PAGES = [
  { cover: true, parts: [['section.hero', ['.eyebrow', 'h1', '.lead', '.byline', '.glance', '.calc']]] },
  { parts: [['#letter', null]] },
  { parts: [['#partner', ['.partner']]] },
  { parts: [['#partner', ['.svc-head', '.cards', '.group-logos']]] },
  { parts: [['#opportunity', null]] },
  { parts: [['#model', null]] },
  { parts: [['#stores', ['.eyebrow', 'h2', '.lead', '.split']]] },
  { parts: [['#stores .blueprint', ['.eyebrow', 'h2', '.lead', '.fmt-row']]], cls: 'pg-formats' },
  { parts: [['#stores .blueprint', ['.bp-econ']]] },
  { parts: [['#academy', ['.eyebrow', 'h2', '.lead', '.guards', '.cadence']]] },
  { parts: [['#academy', ['.eyebrow', 'h2', '.matrix', '.two']]] },
  { parts: [['#thailand', null]] },
  { parts: [['#brand', null], ['#terms', null]] },
  { parts: [['#next', null], ['footer', ['.cta', '.star-note']]], cls: 'pg-last' },
];

const CSS = `
@page{size:297mm 210mm;margin:0}
html,body{margin:0!important;padding:0!important;background:#fff}
body>*:not(#deck){display:none!important}
#deck{display:block}
.pg{position:relative;width:297mm;height:210mm;overflow:hidden;box-sizing:border-box;
  padding:19mm 24mm 17mm;display:flex;flex-direction:column;justify-content:flex-start;
  break-after:page;page-break-after:always;background:#fff;
  --serif:"Cormorant Garamond","Noto Serif Thai",Georgia,serif;--sans:Jost,"IBM Plex Sans Thai",system-ui,sans-serif;
  --blue-l:#f2a3a9;--tint-b:#fbd9db;--band:#fff}
.pg:last-child{break-after:auto}
/* LOI frame: red rule, pink inner rule, diamond corners */
.pg .frame{position:absolute;top:10mm;bottom:10mm;left:11mm;right:11mm;border:1px solid #d92d3a;pointer-events:none}
.pg .frame::after{content:"";position:absolute;inset:1.4mm;border:.5px solid #f2a3a9}
.pg .frame i{position:absolute;width:2.2mm;height:2.2mm;background:#d92d3a;transform:rotate(45deg)}
.pg .frame i:nth-child(1){top:-1.1mm;left:-1.1mm}.pg .frame i:nth-child(2){top:-1.1mm;right:-1.1mm}
.pg .frame i:nth-child(3){bottom:-1.1mm;left:-1.1mm}.pg .frame i:nth-child(4){bottom:-1.1mm;right:-1.1mm}
.run-h{position:absolute;top:0;left:0;right:0;height:10mm;display:flex;align-items:center;justify-content:center;white-space:pre;
  font:500 6.4pt/1 Jost,"IBM Plex Sans Thai",sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#74676a}
.run-f{position:absolute;bottom:0;left:13mm;right:13mm;height:10mm;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;
  font:400 6.8pt/1 Jost,"IBM Plex Sans Thai",sans-serif;color:#74676a}
.run-f .folio{font:italic 500 11pt/1 "Cormorant Garamond",serif;color:#d92d3a}
/* LOI typography */
.pg .fit{font-family:var(--serif);color:#4a3b3d}
.pg h1,.pg h2,.pg h3,.pg h4{font-family:var(--serif)!important;font-weight:500!important;letter-spacing:-.005em!important}
.pg h2{font-size:31px!important;line-height:1.15!important}
.pg h3{font-size:21px!important}
.pg .lead,.pg p,.pg li{font-family:var(--serif)}
.pg .lead{font-size:15px!important}
.pg .eyebrow,.pg .k{font-family:var(--sans)!important;letter-spacing:.22em!important}
.pg .cap,.pg .when,.pg .note{font-family:var(--sans)!important;letter-spacing:.01em!important}
/* section titles: centred cap between pink rules, like LOI section heads */
.pg .wrap>.eyebrow,.pg .blueprint>.eyebrow{display:flex;align-items:center;gap:5mm;margin:0 0 3mm!important;font-size:7pt!important}
.pg .wrap>.eyebrow::before,.pg .wrap>.eyebrow::after,.pg .blueprint>.eyebrow::before,.pg .blueprint>.eyebrow::after{content:"";flex:1;border-top:1px solid #f2a3a9}
.pg .wrap>h2,.pg .blueprint>h2,.pg .wrap>.statement{text-align:center;max-width:none!important;margin-left:auto;margin-right:auto}
.pg .wrap>.lead,.pg .blueprint>.lead{text-align:center;max-width:150mm!important;margin-left:auto!important;margin-right:auto!important;font-style:italic;color:#4a3b3d}
/* Thai: no italics, no tracking (as in the Thai LOI) */
#deck.th .pg h1,#deck.th .pg .lead,#deck.th .pg .calc h4{font-style:normal!important}
#deck.th .pg.cover h1{font-size:46px!important;line-height:1.3!important;font-weight:500!important}
#deck.th .pg .eyebrow,#deck.th .pg .k,#deck.th .run-h{letter-spacing:.02em!important}
#deck.th .pg .wrap>.eyebrow,#deck.th .pg .blueprint>.eyebrow{font-size:8.5pt!important}
/* cards: hairline borders, no shadows */
.pg .card,.pg .three>div,.pg .node,.pg .panel,.pg .guard,.pg .role,.pg .two>div,.pg .matrix,.pg .mapbox,.pg .plan,.pg .profile,.pg .kpis,.pg .terms{box-shadow:none!important;border-radius:2px!important}
.pg .fit{transform-origin:top left}
.pg *,.pg *::before{break-before:auto!important;break-after:auto!important;break-inside:auto!important}
.pg section,.pg footer,.pg .blueprint,.pg .bp-econ{padding:0!important;margin:0!important;border:0!important;background:none!important}
.pg .wrap{padding:0!important;max-width:none!important}
.pg .fit>*>.wrap>*:first-child,.pg .fit>*>*:first-child{margin-top:0!important}
.pg .rv{opacity:1!important;transform:none!important}
.pg .part+.part{margin-top:30px!important;padding-top:26px!important;border-top:1px solid var(--line)!important}
.pg .calc{max-width:none;margin:0}
/* lotus: static solid stroke (the animated gradient lives in the hidden source tree) */
.pg .lotus-fx .p{stroke:#d92d3a!important;animation:none!important;stroke-dashoffset:0!important}
.pg .profile .face.photo{height:auto!important;aspect-ratio:1/1!important}
.pg .profile .face.photo img{object-position:50% 0!important}
/* cover */
.pg.cover{justify-content:center;text-align:center;padding-top:16mm;padding-bottom:15mm}
.pg.cover .c-lotus{line-height:0;margin-bottom:6px;text-align:center}.pg.cover .c-lotus svg{display:inline-block}
.pg.cover h1{font-size:58px!important;line-height:1.02!important;font-style:italic!important;font-weight:400!important}
.pg.cover h1 .dot{font-style:normal}
.pg.cover .seals{display:flex;justify-content:center;align-items:center;gap:7mm;margin:12px 0 4px}
.pg.cover .seals .amp{font:italic 400 30px/1 "Cormorant Garamond",serif;color:#f2a3a9}
.pg.cover .glance{border-top:1px solid #f2a3a9!important;border-bottom:1px solid #f2a3a9!important}
.pg.cover .eyebrow{margin-bottom:6px!important}.pg.cover .lead{margin-top:10px!important}.pg.cover .byline{margin-top:6px!important}
.pg.cover .lead{max-width:60ch;margin-left:auto;margin-right:auto}
.pg.cover .glance{margin-top:18px;max-width:none!important}.pg.cover .glance .big{font-size:28px!important}
.pg.cover .calc{margin-top:16px!important;text-align:left;max-width:none!important;background:#fff!important;border:1px solid #d92d3a!important;outline:.5px solid #f2a3a9;outline-offset:-5px;border-radius:0!important;padding:14px 26px!important}
.pg.cover .calc h4{text-align:center;font:italic 500 21px/1.2 var(--serif)!important;letter-spacing:0!important;text-transform:none!important;color:#d92d3a!important}
.pg.cover .calc .ex{background:#fff4f4!important}
.pg.cover .calc ol{font-size:14px!important;line-height:1.5!important}.pg.cover .calc li{margin-bottom:3px!important}.pg.cover .calc .ex{font-size:13.5px!important}
/* store formats: three columns, plan on top */
.pg-formats .blueprint{display:grid!important;grid-template-columns:repeat(3,1fr);column-gap:28px;align-items:start}
.pg-formats .blueprint>.eyebrow,.pg-formats .blueprint>h2,.pg-formats .blueprint>.lead{grid-column:1/-1}
.pg-formats .blueprint>h2{max-width:none!important;margin-bottom:22px}
.pg-formats .fmt-row{display:flex!important;flex-direction:column;gap:14px!important;margin:0!important;align-items:stretch}
.pg-formats .fmt-row .plan{order:0!important}
.pg-formats .fmt-row .plan svg{width:100%;height:auto;max-height:none!important}
.pg-formats .fmt-row .fmt h3{font-size:24px!important}
.pg-formats .fmt ul{font-size:13px!important}
.pg .role li,.pg .terms dt,.pg .terms dd,.pg .guard p,.pg .kpis .note,.pg .royal{font-size:13.5px!important}
/* last page: next steps + closing */
.pg-last footer .cta{display:block!important}
.pg-last footer .ctas{display:none!important}
.pg-last footer .star-note{margin-top:14px!important}
`;

async function build(lang) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1123, height: 794, deviceScaleFactor: 1 });
  await page.emulateMediaType('print');
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(pathToFileURL(path.join(ROOT, 'index.html')).href + '?lang=' + lang, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500;600&family=Noto+Serif+Thai:wght@400;500&display=swap' });
  await page.evaluate(async () => { for (const f of ['500 20px "Cormorant Garamond"', 'italic 500 20px "Cormorant Garamond"', '400 20px "Cormorant Garamond"', '600 20px "Cormorant Garamond"', '500 20px Jost', '400 20px Jost', '600 20px Jost', '400 20px "Noto Serif Thai"', '500 20px "Noto Serif Thai"']) await document.fonts.load(f, 'Aก'); await document.fonts.ready; });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await new Promise(r => setTimeout(r, 400));
  const report = await page.evaluate((PAGES, CSS, lang) => {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const deck = document.createElement('div'); deck.id = 'deck'; deck.className = lang; document.body.appendChild(deck);
    const shell = el => { const c = el.cloneNode(false); c.removeAttribute('hidden'); return c; };
    // clone the ancestor chain from <body> down to `host`, so section-scoped CSS still applies
    const chain = host => {
      const anc = []; for (let n = host; n && n !== document.body; n = n.parentElement) anc.unshift(n);
      const top = shell(anc[0]); let cur = top;
      for (const a of anc.slice(1)) { const c = shell(a); cur.appendChild(c); cur = c; }
      return [top, cur];
    };
    const roman = n => [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((a,[v,r]) => { while (n >= v) { a += r; n -= v; } return a; }, '');
    const LOTUS = `<svg viewBox="0 0 120 80" width="92" height="61" aria-hidden="true">
      <path d="M60 66 C40 66 20 58 8 44 C26 44 46 54 60 66Z" fill="#fbd9db"/><path d="M60 66 C80 66 100 58 112 44 C94 44 74 54 60 66Z" fill="#fbd9db"/>
      <path d="M60 64 C44 58 30 44 26 26 C40 30 54 44 60 64Z" fill="#f2a3a9"/><path d="M60 64 C76 58 90 44 94 26 C80 30 66 44 60 64Z" fill="#f2a3a9"/>
      <path d="M60 6 C70 24 70 46 60 64 C50 46 50 24 60 6Z" fill="#d92d3a"/><path d="M14 73 L106 73" stroke="#f2a3a9" stroke-width="0.8"/></svg>`;
    const seal = (cap, l1, l2, foot) => `<svg viewBox="0 0 140 140" width="88" height="88" aria-hidden="true">
      <circle cx="70" cy="70" r="66" fill="none" stroke="#d92d3a" stroke-width="1"/><circle cx="70" cy="70" r="58" fill="none" stroke="#f2a3a9" stroke-width="0.6"/>
      <text x="70" y="${l2 ? 55 : 61}" text-anchor="middle" style="font:500 7px Jost,sans-serif;letter-spacing:2px" fill="#d92d3a">${cap}</text>
      <text x="70" y="${l2 ? 74 : 80}" text-anchor="middle" style="font:italic 500 17px 'Cormorant Garamond',serif" fill="#221416">${l1}</text>
      ${l2 ? `<text x="70" y="91" text-anchor="middle" style="font:italic 500 15px 'Cormorant Garamond',serif" fill="#221416">${l2}</text>` : ''}
      <text x="70" y="${l2 ? 106 : 95}" text-anchor="middle" style="font:400 7px Jost,sans-serif;letter-spacing:1.4px" fill="#74676a">${foot}</text></svg>`;
    const SEALS = l => seal(l === 'th' ? 'ผู้ให้สิทธิ' : 'LICENSOR', 'O Ring Massage', '&amp; Spa', l === 'th' ? 'ประเทศไทย' : 'THAILAND')
      + '<div class="amp">&amp;</div>' + seal(l === 'th' ? 'มาสเตอร์พาร์ทเนอร์' : 'MASTER PARTNER', 'Modern Ventures', '', l === 'th' ? 'อินเดีย' : 'INDIA');
    const out = [];
    PAGES.forEach((P, i) => {
      const pg = document.createElement('div'); pg.className = 'pg' + (P.cover ? ' cover' : '') + (P.cls ? ' ' + P.cls : '');
      const fit = document.createElement('div'); fit.className = 'fit'; pg.appendChild(fit);
      P.parts.forEach(([sel, kids], k) => {
        const src = document.querySelector(sel);
        const wrap = src.querySelector(':scope>.wrap') || src;
        const [top, inner] = chain(wrap);
        top.classList.add('part');
        const nodes = kids ? [...wrap.children].filter(c => kids.some(q => c.matches(q))) : [...wrap.children].filter(c => !c.hidden);
        nodes.forEach(n => inner.appendChild(n.cloneNode(true)));
        // section labels are flex rows (rule · text · rule): keep their text in one item so the red O stays inline
        top.querySelectorAll('.wrap>.eyebrow, .blueprint>.eyebrow').forEach(e => { const sp = document.createElement('span'); sp.append(...e.childNodes); e.appendChild(sp); });
        if (P.cover && k === 0) {
          const lo = document.createElement('div'); lo.className = 'c-lotus'; lo.innerHTML = LOTUS;
          top.insertBefore(lo, top.firstChild);
          const se = document.createElement('div'); se.className = 'seals'; se.innerHTML = SEALS(lang);
          const by = top.querySelector('.byline'); by.after(se);
        }
        fit.appendChild(top);
      });
      const fr = document.createElement('div'); fr.className = 'frame'; fr.innerHTML = '<i></i><i></i><i></i><i></i>'; pg.appendChild(fr);
      if (!P.cover) {
        const h = document.createElement('div'); h.className = 'run-h';
        h.textContent = lang === 'th' ? 'ข้อเสนอความร่วมมือ  ·  O Ring Massage & Spa ประเทศอินเดีย' : 'India Partnership Proposal  ·  O Ring Massage & Spa × Modern Ventures';
        const f = document.createElement('div'); f.className = 'run-f';
        f.innerHTML = `<span>${lang === 'th' ? 'เอกสารลับ' : 'Confidential'}</span><span class="folio">${roman(i + 1)}</span><span></span>`;
        pg.append(h, f);
      }
      deck.appendChild(pg);
      // fit: largest zoom whose reflowed height fits the frame
      const cs = getComputedStyle(pg);
      const W = pg.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const H = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const hAt = z => { fit.style.zoom = z; fit.style.width = (W / z) + 'px'; return fit.getBoundingClientRect().height; };
      let lo = 0.5, hi = 1.15;  // Cormorant runs small: allow a little lift, otherwise only shrink
      if (hAt(hi) <= H) lo = hi; else for (let t = 0; t < 18; t++) { const m = (lo + hi) / 2; if (hAt(m) <= H) lo = m; else hi = m; }
      hAt(lo); out.push(`${i + 1}: zoom ${lo.toFixed(2)}`);
    });
    return out.join('\n');
  }, PAGES, CSS, lang);
  console.log(lang.toUpperCase() + '\n' + report);
  const file = path.join(OUT, `O-Ring-India-Proposal-${lang.toUpperCase()}.pdf`);
  await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
  await browser.close();
  console.log('wrote', file);
}

for (const l of (process.env.LANGS || 'en,th').split(',')) await build(l);
