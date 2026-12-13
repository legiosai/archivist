// archivist with a demo library and no server, for the landing. The markup is the app's, written
// by hand from web/src/pages (Library, WorkPage, Reader, Player) and pages/parts.tsx, with the
// app's class names, so app.css styles it as it styles the app. The routes are the app's too:
// #/, #/todo, #/w/…, #/r/…, #/v/…. What is read or watched here is remembered until the page
// is loaded again. When a page of the app changes its markup, this file is changed to match.
import files from "./covers/manifest.js";
import links from "./covers/links.js";
import { COMIC_PAGES, FRAME_COUNT, TEXT_PAGES, comicTone, frameColors, sprite } from "./drawings.js";
import { profile, works as library } from "./library.js";

const root = document.getElementById("root");
const html = document.documentElement;
const embedded = window !== window.parent;                           // in a frame of the landing
// Inside the landing a step in the demo is not a step in the browser's history: Back leaves the page, as it would.
const go = (hash) => (embedded ? location.replace(hash) : location.assign(hash));
const crop = new URLSearchParams(location.search).get("crop");       // the landing's opening shot: ?crop=grid
if (crop) html.classList.add(`crop-${crop}`);
const lang = new URLSearchParams(location.search).get("lang");       // the edition of a work in two languages: ?lang=en
const editionOf = (w) => (w.editions ? (w.editions.includes(lang) ? lang : w.editions[0]) : null);   // else its first
document.body.insertAdjacentHTML("afterbegin", sprite(library));

const TYPE_LABEL = { film: "Película", series: "Serie", anime: "Anime", manga: "Manga", comic: "Cómic", book: "Libro" };
const PLURAL = { film: "Películas", series: "Series", anime: "Anime", manga: "Manga", comic: "Cómics", book: "Libros" };
const ORDER = ["film", "series", "anime", "manga", "comic", "book"];
const CREDIT = { film: "Dirección", series: "Creación", anime: "Estudio", manga: "Autoría", comic: "Autoría", book: "Autoría" };
const STATUS = [["all", "Todas"], ["reading", "En curso"], ["unstarted", "Sin empezar"], ["finished", "Terminadas"]];
const SORT = [["recent", "Recientes"], ["title", "Título"], ["year", "Año"]];
const READING = { rtl: "Derecha a izquierda", ltr: "Izquierda a derecha", vertical: "Vertical" };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const two = (v) => String(v).padStart(2, "0");
const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return (h ? `${h}:${two(m)}` : String(m)) + `:${two(s % 60)}`;
};
const minutes = (v) => { const h = Math.floor(v / 60), m = Math.round(v % 60); return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`; };

// The app's icons (web/src/icons.tsx).
const PATHS = {
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  upload: '<path d="M12 15V4"/><path d="m7 9 5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  library: '<rect x="3" y="4" width="4.5" height="16" rx="1"/><rect x="9.5" y="4" width="4.5" height="16" rx="1"/><path d="m15.6 5.4 3.4-.9 3.4 14.6-3.4.9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  sort: '<path d="M7 4v16"/><path d="m3 16 4 4 4-4"/><path d="M14 6h7"/><path d="M14 12h5"/><path d="M14 18h3"/>',
  captions: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.2a2.4 2.4 0 1 0 0 3.6"/><path d="M17 10.2a2.4 2.4 0 1 0 0 3.6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17"/><path d="M8 3v4"/><path d="M16 3v4"/>',
  sliders: '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};
const icon = (name, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
const PAUSE = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
const VOLUME = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const FULL = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const off = 'tabindex="-1" aria-disabled="true" data-off';     // in the app, not in the demo: it is there and does nothing

// --- the library: every work with its volumes or episodes, and what was read or seen of them
let stamp = 100;
const works = library.map((w) => {
  const [type, slug] = w.id.split("/"), video = type === "film" || type === "series" || type === "anime";
  let units;
  if (w.film) units = [{ key: "film", label: "Película", total: w.film }];
  else if (w.seasons) units = w.seasons.flatMap((count, s) => Array.from({ length: count }, (_, e) => (
    { key: `s${two(s + 1)}e${two(e + 1)}`, label: `T${s + 1} · E${e + 1}`, season: s + 1, episode: e + 1, total: w.len + (((s * 7 + (e + 1) * 13) % 5) - 2) * 37 })));
  else {
    const first = w.first ?? 1;      // the number of the first volume there is
    const name = w.unit ? w.unit[editionOf(w)] ?? w.unit.es : "Tomo";      // or of the first episode, for a work told in episodes
    units = w.vols.map((total, i) => ({ key: `v${two(first + i)}`, label: `${name} ${first + i}`, volume: first + i, total }));
  }
  units.forEach((u, i) => { if (i < (w.done ?? 0)) u.progress = { position: u.total, total: u.total, finished: true, at: 60 - (w.seen ?? 40) }; });
  if (w.now) { const u = units[w.now[0]]; u.progress = { position: w.now[1], total: u.total, finished: false, at: 100 - w.now[2] }; }
  // Its cover: a file of its own if covers/ has one for its slug, else the work's own cover, linked
  // (covers/links.js); with neither, or when the link does not load, the drawing.
  const image = w.image ?? (files[slug] ? `covers/${files[slug]}` : links[slug]?.src ?? null);
  return { ...w, type, slug, video, image, edition: editionOf(w), unitList: units, frame: frameColors(w.pal), tone: comicTone(w.pal) };
});
const byId = Object.fromEntries(works.map((w) => [w.id, w]));
const finished = (w) => w.unitList.filter((u) => u.progress?.finished).length;
const lastOf = (w) => w.unitList.filter((u) => u.progress).sort((a, b) => b.progress.at - a.progress.at)[0] ?? null;   // the unit touched last
const done = (w) => w.unitList.length > 0 && finished(w) === w.unitList.length;
const statusOf = (w) => (done(w) ? "finished" : lastOf(w) ? "reading" : "unstarted");
const pct = (p) => Math.min(100, (p.position / Math.max(1, p.total)) * 100);
const recent = (list) => [...list].sort((a, b) => (lastOf(b)?.progress.at ?? 0) - (lastOf(a)?.progress.at ?? 0) || a.title.localeCompare(b.title, "es"));
const save = (u, position) => { u.progress = { position, total: u.total, finished: position >= u.total, at: ++stamp }; };

// --- pictures
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
const cover = (w) => (w.image
  ? `<img src="${esc(w.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-cover="${w.id}">`
  : `<svg class="drawn" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#c-${w.slug}"/></svg>`);
// A page of a work whose pages may be shared is its own file (pages/), in the edition asked for,
// shown as the app shows a page; every other work's page is drawn.
const pageFile = (w, u, n) => `pages/${w.slug}/${u.key}/${w.edition ? `${w.edition}/` : ""}${two(n)}.webp`;
const page = (w, u, n, cls = "") => {
  if (w.scans) return `<img src="${pageFile(w, u, n)}" alt="Página ${n}"${cls ? ` class="${cls}"` : ""}>`;
  const id = w.type === "book" ? `tx-${n === 1 ? 0 : 1 + ((n + hash(w.slug)) % (TEXT_PAGES - 1))}` : `pg-${(n * 5 + hash(w.slug + u.key)) % COMIC_PAGES}`;
  return `<svg class="drawn page${cls ? ` ${cls}` : ""}" viewBox="0 0 210 300" role="img" aria-label="Página ${n}"${w.type === "comic" ? ` style="--t:${w.tone}"` : ""}><use href="#${id}"/></svg>`;
};
const frame = (w, u, shift = 0) => {
  const i = (w.unitList.indexOf(u) * 5 + hash(w.slug) + shift) % FRAME_COUNT;
  return `<svg class="drawn frame" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="--a:${w.frame[0]};--b:${w.frame[1]};--c:${w.frame[2]}"><use href="#fr-${i}"/></svg>`;
};

// What its volumes are called in a count: tomos, or the work's own word for them (library.js unit).
const unitWord = (w, count) => { const word = (w.unit?.es ?? "Tomo").toLowerCase(); return count === 1 ? word : `${word}s`; };
const unitsLabel = (w) => {
  const count = w.unitList.length;
  if (w.video) return w.type === "film" ? (count === 1 ? "película" : `${count} archivos`) : `${count} ${count === 1 ? "episodio" : "episodios"}`;
  return `${count} ${unitWord(w, count)}`;
};
const whereText = (w, u) => {
  if (u.progress.finished) return "Terminaste esta parte";
  return w.video ? `${clock(u.progress.position)} de ${clock(u.progress.total)}` : `Página ${u.progress.position} de ${u.progress.total}`;
};
const open = (w, u) => `#/${w.video ? "v" : "r"}/${w.id}/${u.key}`;

// --- the bar on top, and the phone's tabs under the thumb (pages/parts.tsx)
const mac = /Mac|iPhone|iPad/.test(navigator.platform);
const header = (active) => `
<div class="top-wrap"><header class="top">
  <a class="brand" href="#/"><span class="mark" aria-hidden="true"><svg viewBox="0 0 13 15"><path d="M0 0h13v15l-6.5-3.7L0 15z" fill="#1b1306"/></svg></span>archivist</a>
  <nav>
    <button class="search-btn wide-only" title="Buscar" ${off}>${icon("search")}<span class="label">Buscar</span><kbd class="label">${mac ? "⌘" : "Ctrl"} K</kbd></button>
    <a href="#/" class="wide-only ${active === "library" ? "on" : ""}">${icon("library")}<span class="label">Biblioteca</span></a>
    <a class="wide-only" ${off}>${icon("upload")}<span class="label">Subir</span></a>
    <div class="menu-wrap"><button class="who" title="Cambiar de perfil" ${off}><span class="avatar sm" style="--h:${profile.hue}" aria-hidden="true">${esc(profile.name.slice(0, 1))}</span><span class="label">${esc(profile.name)}</span>${icon("chevron", "icon chev")}</button></div>
  </nav>
</header></div>
<nav class="tabbar" aria-label="Secciones">
  <a href="#/" class="${active === "library" ? "on" : ""}">${icon("library")}<span>Inicio</span></a>
  <button ${off}>${icon("search")}<span>Buscar</span></button>
  <a ${off}>${icon("upload")}<span>Subir</span></a>
  <a ${off}>${icon("calendar")}<span>Tu año</span></a>
</nav>`;

// --- a work as a card (pages/Library.tsx)
const card = (w, i, badge) => {
  const last = lastOf(w), count = w.unitList.length, read = finished(w);
  const share = last && !last.progress.finished ? pct(last.progress) : read > 0 && !done(w) ? (read / count) * 100 : 0;
  return `<a class="wcard tall" href="#/w/${w.id}" style="--i:${i}">
  <div class="card-art">${cover(w)}${badge ? `<span class="badge">${TYPE_LABEL[w.type]}</span>` : ""}${done(w) ? `<span class="done-badge" title="Terminada">${icon("check")}</span>` : ""}${share > 0 ? `<div class="bar"><div style="width:${share}%"></div></div>` : ""}</div>
  <strong>${esc(w.title)}</strong>
  <span class="sub">${w.year ? `${w.year} · ` : ""}${unitsLabel(w)}</span>
</a>`;
};

// What was left halfway, the latest first.
const keepGoing = () => works.map((w) => ({ w, u: lastOf(w) })).filter((l) => l.u && !(l.u.progress.finished && done(l.w)))
  .sort((a, b) => b.u.progress.at - a.u.progress.at).slice(0, 12);

// The picture of a "Seguir" card: the frame or the page where it was left. A work with a cover file shows
// the cover, whole, as the app shows a page: over itself out of focus.
const whole = (w) => !w.video || Boolean(w.image);
const resumeArt = (w, u) => (whole(w)
  ? `<div class="resume-blur">${cover(w)}</div>${w.image ? cover(w) : page(w, u, Math.max(1, u.progress.position))}`
  : frame(w, u));

function home() {
  const [first, ...rest] = keepGoing();
  let stage = "";
  if (first) {
    const { w, u } = first;
    stage = `<section class="stage-hero bookish">
  <div class="stage-art" aria-hidden="true"><div class="stage-blur">${cover(w)}</div></div>
  <div class="stage-cover">${cover(w)}</div>
  <div class="stage-text">
    <span class="eyebrow">Seguí ${w.video ? "viendo" : "leyendo"}, ${esc(profile.name)}</span>
    <h1>${esc(w.title)}</h1>
    <p class="meta">${[w.year, TYPE_LABEL[w.type], whereText(w, u)].filter(Boolean).join(" · ")}</p>
    ${u.progress.finished ? "" : `<div class="progress-line"><div class="bar"><div style="width:${pct(u.progress)}%"></div></div></div>`}
    <div class="row"><a class="btn primary lg" href="${open(w, u)}">${icon(w.video ? "play" : "book")} Seguir</a><a class="btn lg glass" href="#/w/${w.id}">Detalles</a></div>
  </div>
</section>`;
  }
  const resume = rest.length ? `<section class="shelf-block">
  <div class="shelf-head"><h2>Seguir</h2></div>
  <div class="rail wide">${rest.map(({ w, u }, i) => `<a class="resume-card ${whole(w) ? "pages" : ""}" href="${open(w, u)}" style="--i:${i}">
    <div class="resume-art">${resumeArt(w, u)}<span class="play">${icon(w.video ? "play" : "book")}</span>${u.progress.finished ? "" : `<div class="bar"><div style="width:${pct(u.progress)}%"></div></div>`}</div>
    <strong>${esc(w.title)}</strong>
    <span class="sub">${whereText(w, u)}</span>
  </a>`).join("")}</div>
</section>` : "";
  const shelves = ORDER.map((t) => [t, recent(works.filter((w) => w.type === t))]).filter(([, list]) => list.length).map(([t, list]) => `<section class="shelf-block">
  <div class="shelf-head"><h2>${PLURAL[t]} <span class="count">${list.length}</span></h2><a class="see-all" href="#/todo?tipo=${t}">Ver todo ${icon("next")}</a></div>
  <div class="rail tall">${list.map((w, i) => card(w, i, false)).join("")}</div>
</section>`).join("");
  return `${header("library")}${stage}<main class="home">${resume}${shelves}</main>`;
}

// --- every work in one grid (Catalog in pages/Library.tsx)
const filter = { tab: "all", status: "all", sort: "recent", q: "" };
const norm = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
function shown() {
  const list = works.filter((w) => (filter.tab === "all" || w.type === filter.tab) && (filter.status === "all" || statusOf(w) === filter.status)
    && (!filter.q || norm(`${w.title} ${w.year}`).includes(norm(filter.q))));
  const byTitle = (a, b) => a.title.localeCompare(b.title, "es");
  if (filter.sort === "title") return list.sort(byTitle);
  if (filter.sort === "year") return list.sort((a, b) => b.year - a.year || byTitle(a, b));
  return recent(list);
}
const gridOf = () => {
  const list = shown();
  return list.length ? `<div class="grid">${list.map((w, i) => card(w, i, filter.tab === "all")).join("")}</div>`
    : `<div class="empty"><p class="display">${filter.q ? "Nada con ese nombre" : "Nada con estos filtros"}</p><p>${filter.q ? "Probá con otra palabra, o el título original." : ""}</p></div>`;
};
function catalog() {
  const counts = { all: works.length };
  for (const w of works) counts[w.type] = (counts[w.type] ?? 0) + 1;
  const units = works.reduce((sum, w) => sum + w.unitList.length, 0), read = works.reduce((sum, w) => sum + finished(w), 0);
  const options = (list, current) => list.map(([value, label]) => `<option value="${value}"${current === value ? " selected" : ""}>${label}</option>`).join("");
  return `${header("library")}<main>
  <div class="page-head"><div><span class="eyebrow">Biblioteca</span><h1>${filter.tab === "all" ? "Todo" : PLURAL[filter.tab]}</h1><p class="faint">${works.length} obras · ${units} tomos y episodios · ${read} terminados</p></div>
    <label class="searchbox">${icon("search")}<input type="search" placeholder="Filtrar por título o año" value="${esc(filter.q)}" aria-label="Filtrar" data-filter="q"></label></div>
  <div class="toolbar compact">
    <div class="tabs" role="tablist">${["all", ...ORDER].map((t) => `<button role="tab" aria-selected="${filter.tab === t}" class="${filter.tab === t ? "on" : ""}" data-tab="${t}" data-keep="tab-${t}">${t === "all" ? "Todo" : PLURAL[t]} <span class="count">${counts[t]}</span></button>`).join("")}</div>
    <div class="row selects">
      <label class="sortbox" title="Estado">${icon("sliders")}<select aria-label="Estado" data-filter="status">${options(STATUS, filter.status)}</select></label>
      <label class="sortbox" title="Ordenar">${icon("sort")}<select aria-label="Ordenar" data-filter="sort">${options(SORT, filter.sort)}</select></label>
    </div>
  </div>
  <div id="shown">${gridOf()}</div>
</main>`;
}

// --- a work's page (pages/WorkPage.tsx)
const continueUnit = (w) => {
  const touched = lastOf(w);
  if (!touched) return w.unitList[0];
  if (!touched.progress.finished) return touched;
  return w.unitList[w.unitList.indexOf(touched) + 1] ?? touched;
};
const seasonOf = {};
function workPage(w) {
  const next = continueUnit(w), count = w.unitList.length, read = finished(w), video = w.video;
  const seasons = [...new Set(w.unitList.map((u) => u.season ?? 0))].sort((a, b) => a - b);
  const season = seasonOf[w.id] ?? next.season ?? seasons[0];
  const units = seasons.length > 1 ? w.unitList.filter((u) => (u.season ?? 0) === season) : w.unitList;
  const started = next.progress && !next.progress.finished;
  const single = (w.type === "film" || w.type === "book") && count === 1;
  const pages = single && !video && started ? next.progress : null;
  const share = (read / count) * 100;
  const runtime = video ? Math.round((w.film ?? w.len) / 60) : 0;
  const unitsWord = video ? (w.type === "film" ? (count === 1 ? "archivo" : "archivos") : count === 1 ? "episodio" : "episodios") : unitWord(w, count);
  const progress = pages
    ? `<div class="progress-line"><div class="spread"><span>Página ${pages.position} de ${pages.total}</span><span>${Math.round(pct(pages))} %</span></div><div class="bar"><div style="width:${pct(pages)}%"></div></div></div>`
    : `<div class="progress-line"><div class="spread"><span>${read} de ${count} ${video ? "vistos" : "leídos"}</span><span>${Math.round(share)} %</span></div><div class="bar"><div style="width:${share}%"></div></div></div>`;
  const where = (u) => (!u.progress ? "" : u.progress.finished ? "terminado" : video ? `${clock(u.progress.position)} / ${clock(u.progress.total)}` : `pág. ${u.progress.position}/${u.progress.total}`);
  return `${header()}<section class="work-stage bookish">
  <div class="stage-art" aria-hidden="true"><div class="stage-blur">${cover(w)}</div></div>
  <div class="work-stage-inner">
    <div class="work-cover">${cover(w)}</div>
    <div class="grow">
      <span class="eyebrow">${TYPE_LABEL[w.type]}</span>
      <h1>${esc(w.title)}</h1>
      <div class="chips">
        <span class="chip">${w.year}</span>
        ${runtime ? `<span class="chip">${icon("clock", "icon tiny")}${minutes(runtime)}${w.type !== "film" ? " por episodio" : ""}</span>` : ""}
        ${single && !video ? "" : `<span class="chip">${count} ${unitsWord}</span>`}
        ${seasons.length > 1 ? `<span class="chip">${seasons.length} temporadas</span>` : ""}
        ${w.reading && !video ? `<span class="chip">${READING[w.reading]}</span>` : ""}
      </div>
      <p class="credits"><span class="faint">${CREDIT[w.type]}</span> ${esc(w.by.join(", "))}</p>
      ${progress}
      <div class="row actions">
        <a class="btn primary lg" href="${open(w, next)}">${icon(video ? "play" : "book")}${started ? "Seguir" : video ? "Ver" : "Leer"}${single ? "" : ` · ${next.label}`}</a>
        <a class="btn lg glass round-sm" title="Subir archivos" ${off}>${icon("upload")}<span class="label">Subir</span></a>
        <button class="lg glass round-sm" title="Portada y datos" ${off}>${icon("pencil")}<span class="label">Portada y datos</span></button>
      </div>
    </div>
  </div>
</section>
<main class="work-body">
  ${seasons.length > 1 ? `<div class="tabs season-tabs" role="tablist">${seasons.map((s) => `<button role="tab" aria-selected="${s === season}" class="${s === season ? "on" : ""}" data-season="${s}" data-keep="season-${s}">Temporada ${s}</button>`).join("")}</div>` : ""}
  ${seasons.length <= 1 && !single ? `<h2>${video ? "Episodios" : `${w.unit?.es ?? "Tomo"}s`}</h2>` : ""}
  ${single ? "" : `<ul class="units ${video ? "episodes" : "volumes"}">${units.map((u, i) => `<li><a class="unit ${next.key === u.key ? "current" : ""}" href="${open(w, u)}" style="--i:${i}">
    <div class="thumb">${video ? frame(w, u) : cover(w)}${video ? "" : `<span class="num">${u.volume}</span>`}${u.progress?.finished ? `<span class="done-badge" title="Terminado">${icon("check")}</span>` : ""}<span class="play"><span>${icon(video ? "play" : "book")}</span></span>${u.progress && !u.progress.finished ? `<div class="bar"><div style="width:${pct(u.progress)}%"></div></div>` : ""}</div>
    <div class="meta"><span>${u.label}</span><span>${where(u)}</span></div>
  </a></li>`).join("")}</ul>`}
</main>`;
}

// --- the page reader (pages/Reader.tsx): right to left for manga, two pages at a time where they fit
let reading = null;
const spread = (r) => { const step = r.double ? 2 : 1, last = Math.min(r.u.total, r.page + step - 1); return { step, last, pages: last > r.page ? [r.page, last] : [r.page] }; };
const pagesOf = (r) => { const { pages } = spread(r); return (r.w.reading === "rtl" ? [...pages].reverse() : pages).map((n) => page(r.w, r.u, n, pages.length === 2 ? "half" : "")).join(""); };
const countOf = (r) => { const { last } = spread(r); return `${last > r.page ? `${r.page}–${last}` : r.page} <span class="faint">/ ${r.u.total}</span>`; };
const fillOf = (r) => `${((r.page - 1) / Math.max(1, r.u.total - 1)) * 100}%`;
const nextVolume = (r) => (r.page + spread(r).step > r.u.total ? r.w.unitList[r.w.unitList.indexOf(r.u) + 1] : undefined);
// Pages that are files load ahead, as in the app, so a turn does not wait for them.
const ahead = (r) => {
  if (!r.w.scans) return;
  const { step } = spread(r);
  for (let n = r.page + step; n <= Math.min(r.u.total, r.page + step * 3); n++) new Image().src = pageFile(r.w, r.u, n);
};
function reader(w, u, asked) {
  if (reading?.u !== u) {
    const saved = u.progress && !u.progress.finished ? u.progress.position : 1;
    reading = { w, u, page: Math.min(u.total, Math.max(1, Number(asked.get("p")) || saved)), double: innerWidth >= 560 && innerWidth > innerHeight * 1.15 };     // two pages where two fit
  }
  const r = reading, rtl = w.reading === "rtl", next = nextVolume(r);
  ahead(r);
  return `<div class="reader">
  <div class="reader-bar">
    <a class="back" href="#/w/${w.id}" title="Volver a la obra">${icon("back")}<span>${esc(w.title)}</span></a>
    <span class="pill">${u.label}</span>
    <div class="menu-wrap"><button class="ctl" title="Cómo leer" ${off}>${icon("sliders")}</button></div>
    <div class="reader-progress"><div style="width:${(spread(r).last / u.total) * 100}%"></div></div>
  </div>
  <div class="stage" data-stage>${pagesOf(r)}</div>
  <div class="reader-foot">
    <button class="ctl" data-turn="${rtl ? 1 : -1}" aria-label="${rtl ? "Página siguiente" : "Página anterior"}">${icon("back")}</button>
    <input type="range" min="1" max="${u.total}" value="${r.page}" dir="${rtl ? "rtl" : "ltr"}" aria-label="Página" style="--fill:${fillOf(r)}">
    <button class="ctl" data-turn="${rtl ? -1 : 1}" aria-label="${rtl ? "Página anterior" : "Página siguiente"}">${icon("next")}</button>
    <span class="page-count">${countOf(r)}</span>
    ${next ? `<a class="btn primary" href="#/r/${w.id}/${next.key}?p=1">Seguir con ${next.label}</a>` : ""}
  </div>
</div>`;
}
/** The page changed: what shows it is painted where it is. */
function paintReader() {
  const r = reading, input = root.querySelector(".reader-foot input");
  if (!input || Boolean(nextVolume(r)) !== Boolean(root.querySelector(".reader-foot .btn"))) return render();     // the way to the next volume comes or goes
  root.querySelector(".stage").innerHTML = pagesOf(r);
  ahead(r);
  root.querySelector(".page-count").innerHTML = countOf(r);
  root.querySelector(".reader-progress div").style.width = `${(spread(r).last / r.u.total) * 100}%`;
  input.style.setProperty("--fill", fillOf(r));
  if (Number(input.value) !== r.page) input.value = r.page;
}
function turn(direction) {
  const r = reading;
  if (!r) return;
  const { step } = spread(r), count = r.u.total, at = r.w.unitList.indexOf(r.u);
  if (direction > 0) {
    if (r.page + step <= count) r.page += step;
    else if (r.w.unitList[at + 1]) { save(r.u, count); go(`#/r/${r.w.id}/${r.w.unitList[at + 1].key}?p=1`); return; }
  } else if (r.page > 1) r.page = Math.max(1, r.page - step);
  else if (at > 0) { go(`#/r/${r.w.id}/${r.w.unitList[at - 1].key}`); return; }
  save(r.u, spread(r).last);
  paintReader();
}

// --- the player (pages/Player.tsx): a plain picture stands in for the video, and the clock runs
let playing = null;
const timeOf = (p) => `${clock(p.now)} <span class="faint">/ ${clock(p.u.total)}</span>`;
const shotOf = (p) => frame(p.w, p.u, Math.floor(p.now / 600));               // the picture changes every ten minutes
function player(w, u) {
  if (playing?.u !== u) {
    stop();
    playing = { w, u, now: u.progress && !u.progress.finished ? u.progress.position : 0, on: false, timer: 0 };
  }
  const p = playing, share = (p.now / u.total) * 100, next = w.unitList[w.unitList.indexOf(u) + 1];
  p.shot = Math.floor(p.now / 600);
  return `<div class="player live">
  <div class="player-top">
    <a class="back" href="#/w/${w.id}" aria-label="Volver a la obra">${icon("back")}</a>
    <div class="player-title"><strong>${esc(w.title)}</strong>${w.type !== "film" ? `<span>${u.label}</span>` : ""}</div>
    <div class="menu-wrap"><button class="ctl" title="Audio y subtítulos" ${off}>${icon("captions")}</button></div>
  </div>
  ${shotOf(p)}
  <div class="stage-tap" data-play></div>
  ${p.on ? "" : `<button class="big-play" data-play data-keep="big" aria-label="Reproducir">${icon("play")}</button>`}
  <div class="player-bottom">
    <div class="scrub" role="slider" aria-label="Posición" aria-valuemin="0" aria-valuemax="${u.total}" aria-valuenow="${Math.round(p.now)}" aria-valuetext="${clock(p.now)}" tabindex="0" data-scrub>
      <div class="scrub-track"><div class="scrub-buffered" style="width:${Math.min(100, share + 6)}%"></div><div class="scrub-played" style="width:${share}%"></div></div>
      <div class="scrub-thumb" style="left:${share}%"></div>
    </div>
    <div class="ctl-row">
      <button class="ctl" data-play data-keep="play" aria-label="${p.on ? "Pausa" : "Reproducir"}">${p.on ? PAUSE : icon("play")}</button>
      <button class="ctl" data-skip="-10" aria-label="Diez segundos atrás">${icon("back")}<small>10</small></button>
      <button class="ctl" data-skip="10" aria-label="Diez segundos adelante"><small>10</small>${icon("next")}</button>
      <div class="volume"><button class="ctl" aria-label="Silenciar" ${off}>${VOLUME}</button></div>
      <span class="time">${timeOf(p)}</span>
      <span class="grow"></span>
      ${next ? `<a class="ctl next-ep" href="#/v/${w.id}/${next.key}" title="Siguiente: ${next.label}">${icon("next")}<span class="label">${next.label}</span></a>` : ""}
      <button class="ctl" aria-label="Pantalla completa" ${off}>${FULL}</button>
    </div>
  </div>
</div>`;
}
/** The second changed: the clock and the line are painted where they are. */
function paintPlayer() {
  const p = playing, share = (p.now / p.u.total) * 100, scrub = root.querySelector(".scrub");
  if (!scrub) return;
  scrub.setAttribute("aria-valuenow", Math.round(p.now));
  scrub.setAttribute("aria-valuetext", clock(p.now));
  root.querySelector(".scrub-buffered").style.width = `${Math.min(100, share + 6)}%`;
  root.querySelector(".scrub-played").style.width = `${share}%`;
  root.querySelector(".scrub-thumb").style.left = `${share}%`;
  root.querySelector(".time").innerHTML = timeOf(p);
  if (Math.floor(p.now / 600) !== p.shot) { p.shot = Math.floor(p.now / 600); root.querySelector(".player > svg.frame").outerHTML = shotOf(p); }
}
function stop() { if (playing) { clearInterval(playing.timer); playing.on = false; } }
function seek(seconds) {
  const p = playing;
  p.now = Math.max(0, Math.min(p.u.total, seconds));
  save(p.u, Math.floor(p.now));
  if (p.now >= p.u.total && p.on) { stop(); render(); } else paintPlayer();
}
function toggle() {
  const p = playing;
  if (p.on) stop();
  else { p.on = true; p.timer = setInterval(() => seek(p.now + 1), 1000); }
  render();
}

// --- which page: the app's routes
function render() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [view, kind, slug, unit] = path.split("/").filter(Boolean).map(decodeURIComponent);
  const asked = new URLSearchParams(query), w = byId[`${kind}/${slug}`], u = w?.unitList.find((x) => x.key === unit);
  const keep = document.activeElement?.dataset?.keep;               // the control in use: it gets its focus back
  if (!(view === "v" && u)) stop();
  if (view === "w" && w) root.innerHTML = workPage(w);
  else if (view === "r" && u) root.innerHTML = reader(w, u, asked);
  else if (view === "v" && u) root.innerHTML = player(w, u);
  else if (view === "todo") { if (ORDER.includes(asked.get("tipo"))) filter.tab = asked.get("tipo"); root.innerHTML = catalog(); }
  else root.innerHTML = home();
  html.dataset.view = (view === "w" && w) || ((view === "r" || view === "v") && u) || view === "todo" ? view : "home";
  if (keep) (root.querySelector(`[data-keep="${keep}"]`) ?? (keep === "big" ? root.querySelector('[data-keep="play"]') : null))?.focus();
}
// A crop is the landing's opening shot: after the first step it is the whole app again.
addEventListener("hashchange", () => { html.classList.remove("crop-grid"); scrollTo(0, 0); render(); });

root.addEventListener("click", (e) => {
  const el = e.target.closest("[data-off], [data-tab], [data-season], [data-turn], [data-stage], [data-play], [data-skip], [data-scrub]");
  if (!el) {
    const link = embedded && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) ? e.target.closest('a[href^="#/"]') : null;
    if (link) { e.preventDefault(); go(link.getAttribute("href")); }
    return;
  }
  const d = el.dataset;
  if ("off" in d) e.preventDefault();
  else if (d.tab) { filter.tab = d.tab; render(); }
  else if (d.season) { seasonOf[location.hash.split("/").slice(2, 4).join("/")] = Number(d.season); render(); }
  else if (d.turn) turn(Number(d.turn));
  else if ("stage" in d) {          // a click on a side turns the page; right to left for manga
    const box = el.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, rtl = reading.w.reading === "rtl";
    if (x <= 0.3) turn(rtl ? 1 : -1); else if (x >= 0.7) turn(rtl ? -1 : 1);
  }
  else if ("play" in d) toggle();
  else if (d.skip) seek(playing.now + Number(d.skip));
  else if ("scrub" in d) { const box = el.getBoundingClientRect(); seek(((e.clientX - box.left) / box.width) * playing.u.total); }
});
// A cover, a file or a link, that does not load gives its place back to the drawing.
root.addEventListener("error", (e) => {
  const w = byId[e.target.dataset?.cover];
  if (w?.image) { w.image = null; render(); }
}, true);
root.addEventListener("input", (e) => {
  const el = e.target;
  if (el.matches(".reader-foot input")) {
    reading.page = Number(el.value);
    save(reading.u, spread(reading).last);
    paintReader();
  } else if (el.dataset.filter) {
    filter[el.dataset.filter] = el.value;
    document.getElementById("shown").innerHTML = gridOf();
  }
});
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, select")) return;      // the browser's own keys, and a control's
  const space = e.key === " " && !e.target.closest?.("a, button");
  if (html.dataset.view === "r") {
    const rtl = reading.w.reading === "rtl";
    if (e.key === "ArrowRight") turn(rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") turn(rtl ? 1 : -1);
    else if (space || e.key === "PageDown") { e.preventDefault(); turn(1); }
    else if (e.key === "PageUp") { e.preventDefault(); turn(-1); }
    else if (e.key === "Escape") go(`#/w/${reading.w.id}`);
  } else if (html.dataset.view === "v") {
    if (space) { e.preventDefault(); toggle(); }
    else if (e.key === "ArrowLeft") seek(playing.now - 10);
    else if (e.key === "ArrowRight") seek(playing.now + 10);
  }
});

// Inside the landing the demo does not take the page's scroll from someone passing by: it scrolls
// only after a click, a tap or a key in it, and gives the scroll back when the pointer leaves, the
// focus leaves, or a touch lands on the page outside it.
if (embedded) {
  const hold = () => html.classList.add("held"), release = () => html.classList.remove("held");
  html.classList.add("embedded");
  addEventListener("click", hold);
  addEventListener("keydown", hold);
  addEventListener("blur", release);
  html.addEventListener("mouseleave", release);
  try { parent.addEventListener("pointerdown", release, { capture: true, passive: true }); } catch {}     // not ours to listen to, on another site
}
render();
