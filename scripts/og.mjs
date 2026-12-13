// Draws the share images, docs/img/og.png (English) and docs/img/og-es.png (Spanish), 1200×630,
// from scripts/og.html with headless Chrome.
//
//   node scripts/og.mjs
//
// The PNGs are committed: nothing draws them when the site is published. Run this again when a
// landing's headline changes, or what the demo shows on its first row (the works, their drawn
// covers, the app's stylesheet), and commit the result.
//
// The demo is made of modules, which a browser does not load from a file, so docs/ is served on
// 127.0.0.1 while the images are drawn. Chrome is kept from reaching any other host: the covers
// linked from AniList, TVmaze, Open Library and Wikipedia do not load and the demo shows its
// drawn ones, so no picture of a work ends up in a file of this repository.
//
// No dependency. It needs Node and Chrome: `google-chrome`, or the binary named in CHROME.

import { execFile } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(root, "docs"), PAGE = "/og.html";             // where scripts/og.html is served, next to the site
const CHROME = process.env.CHROME || "google-chrome";
const FILES = { en: "docs/img/og.png", es: "docs/img/og-es.png" };
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };

const server = createServer(async (request, response) => {
  let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = path === PAGE ? join(root, "scripts/og.html") : join(DOCS, path);
  try {
    if (path !== PAGE && !file.startsWith(DOCS + sep)) throw new Error("outside docs/");
    const body = await readFile(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const profile = mkdtempSync(join(tmpdir(), "archivist-og-"));

try {
  for (const [lang, file] of Object.entries(FILES)) {
    // To a file of its own first: if Chrome draws nothing, the image that was there stays.
    const shot = join(profile, `${lang}.png`);
    await promisify(execFile)(CHROME, [
      "--headless=new",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1200,630",
      "--virtual-time-budget=5000",
      "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
      `--user-data-dir=${profile}`,
      `--screenshot=${shot}`,
      `${origin}${PAGE}?lang=${lang}`,
    ]).catch((error) => {
      throw error.code === "ENOENT" ? new Error(`Chrome not found (${CHROME}): name the binary in CHROME`) : error;
    });
    if (!existsSync(shot)) throw new Error(`Chrome did not draw ${file}`);
    copyFileSync(shot, join(root, file));
    console.log(`${file}: drawn`);
  }
} finally {
  server.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
