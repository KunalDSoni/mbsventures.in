// Print an LOI HTML file to PDF (A4, page size from its @page rules).
// Usage, from web/:
//   node tools/oring-india-proposal/build-loi.mjs "$PWD/tools/oring-india-proposal/loi/loi-en.html" "$PWD/public/oring-india-proposal/loi/O-Ring-India-LOI-EN.pdf"
import puppeteer from 'puppeteer-core';
const [src, out] = process.argv.slice(2);
const b = await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const p = await b.newPage();
await p.goto('file://' + src, {waitUntil:'networkidle0', timeout:60000});
await p.evaluate(() => document.fonts.ready);
await p.pdf({path: out, printBackground: true, preferCSSPageSize: true});
await b.close();
