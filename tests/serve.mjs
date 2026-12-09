// Serves the static export in ./out the way GitHub Pages does: /path -> path.html,
// /path/ -> path/index.html, unknown paths -> 404.html with status 404.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..", "out");
const port = Number(process.argv[2] || 3200);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".txt": "text/plain", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".xml": "application/xml", ".ico": "image/x-icon",
};

async function isFile(p) {
  try { return (await stat(p)).isFile(); } catch { return false; }
}

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const base = join(root, path);
  const candidates = [base, `${base}.html`, join(base, "index.html")];
  for (const file of candidates) {
    if (file.startsWith(root) && (await isFile(file))) {
      res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
      return res.end(await readFile(file));
    }
  }
  res.writeHead(404, { "content-type": types[".html"] });
  res.end(await readFile(join(root, "404.html")));
}).listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
