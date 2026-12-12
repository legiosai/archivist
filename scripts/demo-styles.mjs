// The landing's demo (docs/demo) is styled by the app's own stylesheet. This copies it there as it
// is, under a note of the commit it comes from, and names the classes that went away and the
// demo still writes.
//
//   node scripts/demo-styles.mjs

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = "web/src/styles.css", COPY = "docs/demo/app.css", MARKUP = "docs/demo/demo.js";
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const classes = (css) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]));

const css = readFileSync(join(root, SOURCE), "utf8");
const before = existsSync(join(root, COPY)) ? classes(readFileSync(join(root, COPY), "utf8")) : new Set();
const [commit, date] = git("log", "-1", "--format=%h %cs", "--", SOURCE).split(" ");
const loose = git("status", "--porcelain", "--", SOURCE) !== "";

const note = `/* archivist's own stylesheet, as it is: a copy of ${SOURCE} at commit ${commit} (${date})${loose ? ", with changes not committed yet" : ""}.
   Nothing is edited here: what the demo adds is in demo.css. When the app's stylesheet changes,
   node scripts/demo-styles.mjs copies it again. */

`;
writeFileSync(join(root, COPY), note + css);
console.log(`${COPY}: ${SOURCE} at ${commit} (${date})${loose ? ", with changes not committed yet" : ""}`);

// A class the app dropped or renamed leaves the demo's markup without its style.
const now = classes(css), markup = readFileSync(join(root, MARKUP), "utf8");
const gone = [...before].filter((name) => !now.has(name) && new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(markup));
if (gone.length) console.log(`No longer in the stylesheet, and still written by ${MARKUP}: ${gone.sort().join(", ")}`);
