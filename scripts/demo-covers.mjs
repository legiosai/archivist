// A cover of your own for a work of the landing's demo: a file in docs/demo/covers named by the
// work's slug (akira.jpg, dune.webp). This rewrites the folder's manifest from the files that are
// there, so the demo asks only for covers that exist.
//
//   node scripts/demo-covers.mjs

import { readdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { works } from "../docs/demo/library.js";

const FOLDER = "docs/demo/covers", OWN = ["manifest.js", "links.js", "README.md"];
const KINDS = [".webp", ".jpg", ".jpeg"];                       // when a work has two files, the first of these is used
const folder = join(dirname(fileURLToPath(import.meta.url)), "..", FOLDER);
const slugs = new Set(works.map((work) => work.id.split("/")[1]));

const found = {}, unused = [];
const names = readdirSync(folder).filter((name) => !name.startsWith(".") && !OWN.includes(name)).sort();
for (const name of names) {
  const kind = extname(name).toLowerCase(), slug = name.slice(0, name.length - kind.length).toLowerCase();
  if (!KINDS.includes(kind)) unused.push(`${name} (not a .jpg or a .webp)`);
  else if (!slugs.has(slug)) unused.push(`${name} (no work has the slug "${slug}")`);
  else if (!found[slug] || KINDS.indexOf(kind) < KINDS.indexOf(extname(found[slug]).toLowerCase())) {
    if (found[slug]) unused.push(`${found[slug]} (${name} is used)`);
    found[slug] = name;
  } else unused.push(`${name} (${found[slug]} is used)`);
}

const lines = Object.keys(found).sort().map((slug) => `  ${JSON.stringify(slug)}: ${JSON.stringify(found[slug])},\n`).join("");
writeFileSync(join(folder, "manifest.js"), `// The works with a cover file in this folder. Written by scripts/demo-covers.mjs from the files
// that are here: run it after adding or removing one, and do not edit this by hand.
export default {${lines ? `\n${lines}` : ""}};
`);

const count = Object.keys(found).length;
console.log(`${FOLDER}/manifest.js: ${count} of ${slugs.size} works with a cover of their own${count ? `: ${Object.keys(found).sort().join(", ")}` : ""}`);
if (unused.length) console.log(`Not used: ${unused.join("; ")}`);
