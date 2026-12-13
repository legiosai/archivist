// The demo's pictures, drawn as SVG symbols: a cover for each work, placeholder pages and plain
// frames. Nothing here copies a published cover, page or still. A cover is the title set in
// type, a small line and one plain shape in two colors; a page is panels and lines; a frame is
// two or three flat shapes. A work in the public domain brings its own pages (library.js scans,
// in pages/): the reader shows those files, and its cover is still drawn here for when its own
// does not load.

const W = 200, H = 300;                                   // a cover, 2:3
const SERIF = "'Fraunces Variable', Georgia, serif";
const SANS = "'Inter Variable', system-ui, sans-serif";
// How wide a letter runs, as a share of the font size (generous, so no title leaves its cover).
const RUN = { serif: 0.63, sans: 0.66, caps: 0.82 };
const MAX = { serif: 50, sans: 46, caps: 28 };

const n = (v) => String(Math.round(v * 10) / 10);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const each = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join("");

// --- the shapes: each fills a zone 200 wide and h tall with color c (b is the cover's background)
const SHAPES = {
  disc: (h, c) => `<circle cx="100" cy="${n(h / 2)}" r="${n(Math.min(74, h / 2 - 16))}" fill="${c}"/>`,
  sun: (h, c) => `<circle cx="100" cy="${n(h)}" r="${n(Math.min(86, h - 22))}" fill="${c}"/>`,
  rings: (h, c) => { const r = Math.min(72, h / 2 - 16); return [1, 0.64, 0.28].map((k) => `<circle cx="100" cy="${n(h / 2)}" r="${n(r * k)}" fill="none" stroke="${c}" stroke-width="8"/>`).join(""); },
  bars: (h, c) => [0.42, 0.78, 0.58, 0.9, 0.34].map((k, i) => `<rect x="${22 + i * 33}" y="${n(h - h * k)}" width="23" height="${n(h * k)}" fill="${c}"/>`).join(""),
  stripes: (h, c) => [96, 164, 128, 200, 74].map((w, i) => `<rect x="0" y="${n(h / 2 - 58 + i * 25)}" width="${w}" height="13" fill="${c}"/>`).join(""),
  diag: (h, c) => `<path d="M0 ${n(h * 0.74)} 200 ${n(h * 0.12)}V${n(h * 0.46)}L0 ${n(h * 1.08)}z" fill="${c}"/>`,
  tri: (h, c) => `<path d="M100 ${n(h * 0.14)} 178 ${n(h * 0.88)}H22z" fill="${c}"/>`,
  arch: (h, c) => `<path d="M56 ${n(h)}V${n(h * 0.5)}a44 44 0 0 1 88 0V${n(h)}z" fill="${c}"/>`,
  dots: (h, c) => { const rows = Math.max(2, Math.floor((h - 30) / 38)), top = (h - (rows - 1) * 38) / 2; return each(rows, (y) => each(4, (x) => `<circle cx="${43 + x * 38}" cy="${n(top + y * 38)}" r="9" fill="${c}"/>`)); },
  steps: (h, c) => each(4, (i) => `<rect x="${20 + i * 40}" y="${n(h - (i + 1) * h * 0.21)}" width="40" height="${n((i + 1) * h * 0.21)}" fill="${c}"/>`),
  quarters: (h, c) => { const r = n(Math.min(112, h * 0.66)); return `<path d="M0 0h${r}a${r} ${r} 0 0 1-${r} ${r}z" fill="${c}"/><path d="M200 ${n(h)}h-${r}a${r} ${r} 0 0 1 ${r}-${r}z" fill="${c}"/>`; },
  split: (h, c, b) => `<rect x="100" y="0" width="100" height="${n(h)}" fill="${c}"/><circle cx="50" cy="${n(h / 2)}" r="24" fill="${c}"/><circle cx="150" cy="${n(h / 2)}" r="24" fill="${b}"/>`,
  cross: (h, c) => `<path d="M24 22 176 ${n(h - 22)}M176 22 24 ${n(h - 22)}" stroke="${c}" stroke-width="10" fill="none"/><rect x="82" y="${n(h / 2 - 18)}" width="36" height="36" fill="${c}"/>`,
  waves: (h, c) => each(4, (j) => `<path d="M-12 ${n(h * 0.24 + j * h * 0.18)}q28-24 56 0t56 0 56 0 56 0" fill="none" stroke="${c}" stroke-width="8"/>`),
  squares: (h, c, b) => { const s = Math.min(144, h - 34); return [[1, c], [0.66, b], [0.33, c]].map(([k, color]) => `<rect x="${n(100 - (s * k) / 2)}" y="${n(h / 2 - (s * k) / 2)}" width="${n(s * k)}" height="${n(s * k)}" fill="${color}"/>`).join(""); },
  moon: (h, c, b) => { const r = Math.min(66, h / 2 - 18); return `<circle cx="94" cy="${n(h / 2)}" r="${n(r)}" fill="${c}"/><circle cx="${n(94 + r * 0.5)}" cy="${n(h / 2 - r * 0.24)}" r="${n(r)}" fill="${b}"/>`; },
  grid: (h, c) => { const s = Math.min(150, h - 34), t = (s - 16) / 3; return each(3, (y) => each(3, (x) => `<rect x="${n(100 - s / 2 + x * (t + 8))}" y="${n(h / 2 - s / 2 + y * (t + 8))}" width="${n(t)}" height="${n(t)}" fill="${c}"${(x + y) % 2 ? ' opacity="0.45"' : ""}/>`)); },
  beam: (h, c) => `<path d="M90 0h20l66 ${n(h)}H24z" fill="${c}"/>`,
  window: (h, c) => { const tall = Math.min(h - 44, 150), y = h / 2 - tall / 2; return `<rect x="46" y="${n(y)}" width="108" height="${n(tall)}" fill="none" stroke="${c}" stroke-width="9"/><path d="M100 ${n(y)}v${n(tall)}M46 ${n(h / 2)}h108" stroke="${c}" stroke-width="9"/>`; },
  orbit: (h, c) => `<ellipse cx="100" cy="${n(h / 2)}" rx="78" ry="30" fill="none" stroke="${c}" stroke-width="7" transform="rotate(-22 100 ${n(h / 2)})"/><circle cx="100" cy="${n(h / 2)}" r="24" fill="${c}"/>`,
};

/** A work's cover as <symbol id="c-slug">. */
function cover(work) {
  const slug = work.id.split("/")[1], [bg, shape, ink] = work.pal, face = work.face;
  const lines = (work.lines ?? [work.title]).map((l) => (face === "caps" ? l.toUpperCase() : l));
  const size = Math.min(MAX[face], 168 / (RUN[face] * Math.max(...lines.map((l) => l.length))));
  const lead = size * (face === "caps" ? 1.12 : 1);
  const block = (lines.length - 1) * lead + size * 0.78;       // the title, from the top of its capitals to its last baseline
  let first, small, zone;
  if (work.top) { small = 29; first = 29 + 15 + size * 0.78; zone = [first + (lines.length - 1) * lead + 18, H]; }
  else { first = 257 - (lines.length - 1) * lead; small = 281; zone = [0, 257 - block - 18]; }
  const font = face === "serif" ? `font-family="${SERIF}" font-weight="600" letter-spacing="-0.6"`
    : face === "sans" ? `font-family="${SANS}" font-weight="800" letter-spacing="${n(-size * 0.035)}"`
    : `font-family="${SANS}" font-weight="700" letter-spacing="${n(size * 0.06)}"`;
  const tall = zone[1] - zone[0];
  return `<symbol id="c-${slug}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>`
    + `<svg x="0" y="${n(zone[0])}" width="${W}" height="${n(tall)}" overflow="hidden">${SHAPES[work.shape](tall, shape, bg)}</svg>`
    + `<g fill="${ink}"><g ${font} font-size="${n(size)}">${lines.map((l, i) => `<text x="16" y="${n(first + i * lead)}">${esc(l)}</text>`).join("")}</g>`
    + `<text x="16.5" y="${small}" font-family="${SANS}" font-weight="600" font-size="8.4" letter-spacing="1.3" opacity="0.78">${esc(String(work.line ?? work.year).toUpperCase())}</text></g></symbol>`;
}

// --- pages: panels and lines, nothing else. The same numbers every time, so a page is always the same page.
const PW = 210, PH = 300, PAPER = "#f2efe7", INK = "#1c1b19";
const TONE = 'style="fill:var(--t,#c9c6bd)"';

function dice(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, between: (lo, hi) => lo + next() * (hi - lo), pick: (list) => list[Math.floor(next() * list.length)] };
}

function panel(d, x, y, w, h) {
  let inner = "";
  const kind = d.pick(["tone", "speed", "block", "disc", "hatch", "empty", "tone", "burst", "speed", "block"]);
  if (kind === "tone") inner = `<rect width="${n(w)}" height="${n(h)}" ${TONE} opacity="0.5"/><rect x="${n(w * d.between(0.1, 0.5))}" y="${n(h * 0.42)}" width="${n(w * 0.42)}" height="${n(h)}" ${TONE}/>`;
  else if (kind === "burst") {
    const cx = w * d.between(0.3, 0.7), cy = h * d.between(0.3, 0.7);
    const rays = each(18, (i) => { const a = (i / 18) * Math.PI * 2; return `M${n(cx + Math.cos(a) * w * 0.2)} ${n(cy + Math.sin(a) * h * 0.2)}L${n(cx + Math.cos(a) * w * 1.2)} ${n(cy + Math.sin(a) * h * 1.2)}`; });
    inner = `<path d="${rays}" stroke="${INK}" stroke-width="0.6" opacity="0.45"/>`;
  } else if (kind === "speed") {
    const lines = each(Math.floor(h / 4.4), (i) => `M${n(w * d.between(0, 0.5))} ${n(4 + i * 4.4)}h${n(w * d.between(0.3, 0.9))}`);
    inner = `<path d="${lines}" stroke="${INK}" stroke-width="0.6" opacity="0.4"/><rect x="${n(w * 0.56)}" y="${n(h * 0.3)}" width="${n(w * 0.3)}" height="${n(h)}" ${TONE}/>`;
  } else if (kind === "block") inner = each(4, (i) => { const bw = w * d.between(0.14, 0.24), bh = h * d.between(0.3, 0.8); return `<rect x="${n(w * 0.08 + i * w * 0.23)}" y="${n(h - bh)}" width="${n(bw)}" height="${n(bh)}" ${TONE}/>`; });
  else if (kind === "disc") inner = `<rect y="${n(h * 0.7)}" width="${n(w)}" height="${n(h)}" ${TONE} opacity="0.5"/><circle cx="${n(w * d.between(0.35, 0.65))}" cy="${n(h * 0.5)}" r="${n(Math.min(w, h) * 0.26)}" ${TONE}/>`;
  else if (kind === "hatch") inner = `<path d="${each(Math.floor((w + h) / 5) + 1, (i) => `M${n(i * 5)} 0L${n(i * 5 - h)} ${n(h)}`)}" stroke="${INK}" stroke-width="0.6" opacity="0.3"/>`;
  if (w > 44 && h > 34 && d.next() < 0.62) {                    // a balloon, with two lines for its words
    const bx = d.next() < 0.5 ? w * 0.3 : w * 0.7, by = h * 0.24, rx = Math.min(17, w * 0.2), ry = Math.min(10, h * 0.16);
    inner += `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(rx)}" ry="${n(ry)}" fill="#fff" stroke="${INK}" stroke-width="1"/>`
      + `<path d="M${n(bx - rx * 0.5)} ${n(by - 2)}h${n(rx)}M${n(bx - rx * 0.4)} ${n(by + 2.5)}h${n(rx * 0.7)}" stroke="${INK}" stroke-width="0.9" opacity="0.55"/>`;
  }
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`
    + `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" overflow="hidden">${inner}</svg>`;
}

/** A page of a manga or a comic: rows of panels. */
function comicPage(i) {
  const d = dice(4100 + i * 7), margin = 11, gutter = 5;
  const rows = d.pick([2, 3, 3, 4]), heights = Array.from({ length: rows }, () => d.between(0.8, 1.5));
  const all = heights.reduce((a, b) => a + b, 0);
  let out = "", y = margin;
  for (const share of heights) {
    const h = ((PH - 2 * margin - gutter * (rows - 1)) * share) / all;
    const cols = rows > 2 ? d.pick([1, 2, 2, 3]) : d.pick([1, 2]), widths = Array.from({ length: cols }, () => d.between(0.7, 1.5));
    const whole = widths.reduce((a, b) => a + b, 0);
    let x = margin;
    for (const part of widths) { const w = ((PW - 2 * margin - gutter * (cols - 1)) * part) / whole; out += panel(d, x, y, w, h); x += w + gutter; }
    y += h + gutter;
  }
  return `<symbol id="pg-${i}" viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="${PAPER}"/>${out}</symbol>`;
}

/** A page of a book: paragraphs as lines. The first one opens a chapter. */
function textPage(i) {
  const d = dice(900 + i);
  let out = i === 0 ? `<rect x="30" y="46" width="74" height="7" fill="${INK}" opacity="0.8"/>` : "", y = i === 0 ? 78 : 34;
  while (y < PH - 44) {
    const count = 4 + Math.floor(d.next() * 6);
    for (let k = 0; k < count && y < PH - 40; k++, y += 6.6) out += `<rect x="30" y="${n(y)}" width="${k === count - 1 ? Math.round(d.between(50, 130)) : 150}" height="2.2" fill="${INK}" opacity="0.42"/>`;
    y += 5;
  }
  return `<symbol id="tx-${i}" viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="${PAPER}"/>${out}<rect x="99" y="${PH - 22}" width="12" height="2.2" fill="${INK}" opacity="0.42"/></symbol>`;
}

// --- frames: a plain picture in a work's colors (--a the ground, --b the shape, --c the light)
const A = 'style="fill:var(--a)"', B = 'style="fill:var(--b)"', C = 'style="fill:var(--c)"';
const FRAMES = [
  `<rect y="118" width="320" height="62" ${B} opacity="0.5"/><circle cx="224" cy="80" r="27" ${C}/>`,                                               // a low horizon and a disc
  `<rect y="132" width="320" height="48" ${B} opacity="0.4"/><rect x="52" y="44" width="26" height="92" ${B}/><rect x="88" y="70" width="20" height="66" ${B} opacity="0.8"/><rect x="118" y="28" width="30" height="108" ${B} opacity="0.65"/><circle cx="250" cy="52" r="12" ${C}/>`,   // three towers
  `<rect y="126" width="320" height="54" ${B} opacity="0.3"/><rect x="186" y="42" width="40" height="84" ${C}/><path d="M186 126h40l34 54h-118z" ${C} opacity="0.35"/>`,   // a lit doorway and its light on the floor
  `<rect y="84" width="320" height="96" ${B} opacity="0.4"/><path d="M96 180 154 84h12l58 96z" ${C} opacity="0.7"/><circle cx="76" cy="46" r="15" ${B}/>`,              // a road to the horizon
  [70, 118, 54, 96, 140, 62, 88].map((h, i) => `<rect x="${12 + i * 44}" y="${180 - h}" width="34" height="${h}" ${B} opacity="${(0.45 + (i % 3) * 0.2).toFixed(2)}"/>`).join("") + `<circle cx="270" cy="32" r="11" ${C}/>`,   // a skyline
  `<path d="${each(16, (i) => `M${24 + i * 22} 0l-34 150`)}" style="stroke:var(--b)" stroke-width="1.4" opacity="0.6" fill="none"/><rect y="150" width="320" height="30" ${C} opacity="0.45"/>`,   // rain
];
export const FRAME_COUNT = FRAMES.length, COMIC_PAGES = 8, TEXT_PAGES = 3;

// --- colors
const parts = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** k of the way from color a to color b. */
export const mix = (a, b, k) => { const pa = parts(a), pb = parts(b); return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const luma = (c) => { const [r, g, b] = parts(c).map((v) => v / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** A frame's three colors from a cover's: a dark ground, the shape, a light. */
export const frameColors = ([bg, shape]) => { const [dark, light] = luma(bg) < luma(shape) ? [bg, shape] : [shape, bg]; return [mix(dark, "#000000", 0.45), mix(dark, light, 0.35), light]; };
/** The tone of a comic's panels: the lighter of the cover's two colors, washed out. */
export const comicTone = ([bg, shape]) => mix(luma(shape) > luma(bg) ? shape : bg, "#ffffff", 0.35);

/** Every picture the demo uses, as one hidden <svg> of symbols. */
export const sprite = (works) => '<svg class="sprite" width="0" height="0" aria-hidden="true">'
  + works.map(cover).join("") + each(COMIC_PAGES, comicPage) + each(TEXT_PAGES, textPage)
  + FRAMES.map((shapes, i) => `<symbol id="fr-${i}" viewBox="0 0 320 180"><rect width="320" height="180" ${A}/>${shapes}</symbol>`).join("") + "</svg>";
