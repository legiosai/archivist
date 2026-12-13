// The demo's library: every work is data. A cover is drawn from the title, the small line under
// it (who made it, or the year), three colors and a shape; none of it is a work's published art.
// A work whose slug has a file in covers/ shows that file instead (see covers/README.md). Pages
// are drawn too, except those of a work whose pages may be shared, which are files (pages/).
//
//   id       kind/slug, as in the app
//   by       who made it, for the work's page
//   line     the small line on the cover; the year if there is none
//   pal      background, shape, title
//   shape    one of the shapes in drawings.js
//   face     serif (Fraunces), sans (Inter, heavy) or caps (Inter, spaced capitals)
//   lines    the title broken in lines, when it is long
//   top      the title above the shape instead of under it
//   film     its length in seconds;  seasons + len: episodes per season and a usual length;
//   vols     pages per volume
//   first    the number of its first volume or episode, when the library starts at a later one
//   unit     what one of its volumes is called when it is not a tomo: { es: "Episodio", en: "Episode" }
//   scans    its pages are files, pages/<slug>/v01/01.webp and on (v31/ for a first episode 31),
//            from a source that lets them be shared (see pages/README.md); vols counts them
//   editions the languages its pages come in, a folder each (v31/es/01.webp); the first unless
//            the demo's address asks for another, as the English landing does with ?lang=en
//   done     how many of its volumes or episodes are finished, from the first
//   seen     how long ago the last of them was (a higher number is longer ago)
//   now      left halfway: [which unit, the page or the second, its place among the latest]

const PAPER = "#f1eadb";
const run = (count, f) => Array.from({ length: count }, (_, i) => f(i));

export const profile = { name: "Ada", hue: 32 };

export const works = [
  // films
  { id: "film/blade-runner", title: "Blade Runner", year: 1982, by: ["Ridley Scott"], pal: ["#c4432c", "#f1e3c8", "#f6eede"], shape: "window", face: "serif", lines: ["Blade", "Runner"], film: 7056, now: [0, 3735, 4] },
  { id: "film/alien", title: "Alien", year: 1979, by: ["Ridley Scott"], pal: ["#e3c458", "#191919", "#191919"], shape: "tri", face: "sans", film: 7020, done: 1, seen: 30 },
  { id: "film/metropolis", title: "Metropolis", year: 1927, by: ["Fritz Lang"], pal: ["#1f6a6e", "#a9d3c0", PAPER], shape: "steps", face: "caps", film: 8880, top: true },
  { id: "film/casablanca", title: "Casablanca", year: 1942, by: ["Michael Curtiz"], pal: ["#e6dcc6", "#b3542e", "#1a1a1a"], shape: "split", face: "serif", film: 6120, done: 1, seen: 22 },
  { id: "film/stalker", title: "Stalker", year: 1979, by: ["Andrei Tarkovsky"], pal: ["#4d5233", "#d3c08f", PAPER], shape: "sun", face: "sans", film: 9660, top: true },
  { id: "film/rashomon", title: "Rashomon", year: 1950, by: ["Akira Kurosawa"], pal: ["#86b3cf", "#1b2a49", "#14203a"], shape: "bars", face: "serif", film: 5280 },
  // series
  { id: "series/breaking-bad", title: "Breaking Bad", year: 2008, by: ["Vince Gilligan"], pal: ["#d8bf5f", "#24533a", "#14251b"], shape: "squares", face: "sans", lines: ["Breaking", "Bad"], seasons: [7, 13, 13, 13, 16], len: 2820, done: 5, now: [5, 1900, 2] },
  { id: "series/twin-peaks", title: "Twin Peaks", year: 1990, by: ["David Lynch", "Mark Frost"], pal: ["#d7cfbf", "#35506b", "#1d2c3c"], shape: "squares", face: "serif", lines: ["Twin", "Peaks"], seasons: [8, 22], len: 2820 },
  { id: "series/the-wire", title: "The Wire", year: 2002, by: ["David Simon"], pal: ["#18181a", "#d9a441", PAPER], shape: "stripes", face: "caps", lines: ["The", "Wire"], seasons: [13, 12, 12, 13, 10], len: 3480, top: true },
  { id: "series/severance", title: "Severance", year: 2022, by: ["Dan Erickson"], pal: ["#d58b8f", "#56284a", "#3a1a31"], shape: "grid", face: "sans", seasons: [9, 10], len: 3000 },
  { id: "series/chernobyl", title: "Chernobyl", year: 2019, by: ["Craig Mazin"], pal: ["#343b49", "#cdb38a", PAPER], shape: "arch", face: "serif", seasons: [5], len: 3900, done: 5, seen: 18 },
  { id: "series/mr-robot", title: "Mr. Robot", year: 2015, by: ["Sam Esmail"], pal: ["#2d5a45", "#9fc9b3", PAPER], shape: "cross", face: "caps", lines: ["Mr.", "Robot"], seasons: [10, 12, 10, 13], len: 2940, top: true },
  // anime
  { id: "anime/cowboy-bebop", title: "Cowboy Bebop", year: 1998, by: ["Sunrise"], pal: ["#9fc9b3", "#1f4d3f", "#12231d"], shape: "waves", face: "sans", lines: ["Cowboy", "Bebop"], seasons: [26], len: 1450, done: 11, now: [11, 843, 5] },
  { id: "anime/neon-genesis-evangelion", title: "Neon Genesis Evangelion", year: 1995, by: ["Gainax"], pal: ["#cdb38a", "#4a2f22", "#201510"], shape: "quarters", face: "sans", lines: ["Neon Genesis", "Evangelion"], seasons: [26], len: 1440, done: 26, seen: 14 },
  { id: "anime/serial-experiments-lain", title: "Serial Experiments Lain", year: 1998, by: ["Triangle Staff"], pal: ["#8f949b", "#17181a", "#111214"], shape: "dots", face: "caps", lines: ["Serial", "Experiments", "Lain"], seasons: [13], len: 1410, top: true },
  { id: "anime/samurai-champloo", title: "Samurai Champloo", year: 2004, by: ["Manglobe"], pal: ["#dd7a2e", "#1b2a49", "#14203a"], shape: "diag", face: "sans", lines: ["Samurai", "Champloo"], seasons: [26], len: 1440 },
  { id: "anime/mushishi", title: "Mushishi", year: 2005, by: ["Artland"], pal: ["#b9aad9", "#3e2f6b", "#281d4a"], shape: "moon", face: "serif", seasons: [26], len: 1440 },
  { id: "anime/planetes", title: "Planetes", year: 2003, by: ["Sunrise"], pal: ["#2f5f9e", PAPER, PAPER], shape: "orbit", face: "sans", seasons: [26], len: 1500, top: true },
  // manga
  { id: "manga/akira", title: "Akira", year: 1982, by: ["Katsuhiro Otomo"], line: "Otomo", pal: ["#efe6d3", "#1b2a49", "#141414"], shape: "disc", face: "serif", reading: "rtl", vols: [362, 304, 282, 394, 414, 440], done: 3, now: [3, 132, 1] },
  { id: "manga/berserk", title: "Berserk", year: 1989, by: ["Kentaro Miura"], line: "Miura", pal: ["#5a3b2a", "#d9a441", PAPER], shape: "beam", face: "sans", reading: "rtl", vols: run(41, (i) => 224 + ((i * 17) % 37)) },
  { id: "manga/blame", title: "Blame!", year: 1997, by: ["Tsutomu Nihei"], line: "Nihei", pal: ["#d6d2c8", "#1a1a1a", "#1a1a1a"], shape: "steps", face: "caps", reading: "rtl", vols: run(10, (i) => 200 + ((i * 23) % 41)), top: true },
  { id: "manga/monster", title: "Monster", year: 1994, by: ["Naoki Urasawa"], line: "Urasawa", pal: ["#7a2f3a", "#e9c7b0", "#f4e7dc"], shape: "window", face: "serif", reading: "rtl", vols: run(18, (i) => 208 + ((i * 13) % 29)), done: 18, seen: 10 },
  { id: "manga/nausicaa", title: "Nausicaä", year: 1982, by: ["Hayao Miyazaki"], line: "Miyazaki", pal: ["#24463a", "#c9d98f", PAPER], shape: "rings", face: "serif", reading: "rtl", vols: run(7, (i) => 136 + ((i * 19) % 43)) },
  { id: "manga/vagabond", title: "Vagabond", year: 1998, by: ["Takehiko Inoue"], line: "Inoue", pal: ["#e0d6c0", "#8a3324", "#1a1a1a"], shape: "arch", face: "serif", reading: "rtl", vols: run(37, (i) => 212 + ((i * 11) % 31)) },
  { id: "manga/hokusai-manga", title: "Hokusai Manga", year: 1814, by: ["Katsushika Hokusai"], line: "Hokusai", pal: ["#8ea2ae", "#efe6d3", "#1a1a1a"], shape: "waves", face: "serif", lines: ["Hokusai", "Manga"], reading: "rtl", vols: [16], first: 12, scans: true },
  { id: "manga/hyakki-gadan", title: "Hyakki Gadan", year: 1889, by: ["Kawanabe Kyōsai"], line: "Kyōsai", pal: ["#c9a56b", "#b8402e", "#1a1a1a"], shape: "orbit", face: "serif", lines: ["Hyakki", "Gadan"], reading: "rtl", vols: [16], scans: true },
  // comics
  { id: "comic/watchmen", title: "Watchmen", year: 1986, by: ["Alan Moore", "Dave Gibbons"], line: "Moore · Gibbons", pal: ["#1b2a49", "#8db7d2", PAPER], shape: "diag", face: "sans", reading: "ltr", vols: run(12, (i) => 28 + ((i * 5) % 7)), done: 6, now: [6, 12, 3] },
  { id: "comic/maus", title: "Maus", year: 1980, by: ["Art Spiegelman"], line: "Spiegelman", pal: ["#9a9b8a", "#2a2b26", "#161713"], shape: "squares", face: "sans", reading: "ltr", vols: [160, 136], done: 2, seen: 16 },
  { id: "comic/the-sandman", title: "The Sandman", year: 1989, by: ["Neil Gaiman"], line: "Gaiman", pal: ["#3e2f6b", "#e7dcc0", PAPER], shape: "moon", face: "serif", lines: ["The", "Sandman"], reading: "ltr", vols: run(10, (i) => 232 + ((i * 29) % 61)) },
  { id: "comic/el-eternauta", title: "El Eternauta", year: 1957, by: ["Héctor G. Oesterheld", "Francisco Solano López"], line: "Oesterheld · Solano López", pal: ["#1d4a57", "#e3c458", PAPER], shape: "bars", face: "sans", lines: ["El", "Eternauta"], reading: "ltr", vols: [352], top: true },
  { id: "comic/persepolis", title: "Persepolis", year: 2000, by: ["Marjane Satrapi"], line: "Satrapi", pal: ["#e9e2d2", "#c4432c", "#1a1a1a"], shape: "dots", face: "serif", reading: "ltr", vols: [76, 88, 96, 100] },
  { id: "comic/saga", title: "Saga", year: 2012, by: ["Brian K. Vaughan", "Fiona Staples"], line: "Vaughan · Staples", pal: ["#b4365f", "#f1d7a8", "#f8eede"], shape: "quarters", face: "sans", reading: "ltr", vols: run(11, (i) => 152 + ((i * 7) % 17)) },
  { id: "comic/little-nemo", title: "Little Nemo in Slumberland", year: 1905, by: ["Winsor McCay"], line: "McCay", pal: ["#2f5f9e", "#e3c458", PAPER], shape: "moon", face: "serif", lines: ["Little Nemo", "in Slumberland"], reading: "ltr", vols: [12], scans: true },
  { id: "comic/pepper-carrot", title: "Pepper&Carrot", year: 2019, by: ["David Revoy"], line: "Revoy", pal: ["#2a1f4f", "#f08a3c", PAPER], shape: "sun", face: "sans", lines: ["Pepper", "&Carrot"], reading: "ltr", vols: [7], first: 31, unit: { es: "Episodio", en: "Episode" }, scans: true, editions: ["es", "en"] },
  // books
  { id: "book/dune", title: "Dune", year: 1965, by: ["Frank Herbert"], line: "Herbert", pal: ["#56284a", "#d98f96", "#f4e7dc"], shape: "stripes", face: "serif", reading: "ltr", vols: [612], now: [0, 211, 6] },
  { id: "book/neuromancer", title: "Neuromancer", year: 1984, by: ["William Gibson"], line: "Gibson", pal: ["#17181a", "#9fc9b3", "#9fc9b3"], shape: "grid", face: "caps", reading: "ltr", vols: [271], top: true },
  { id: "book/ficciones", title: "Ficciones", year: 1944, by: ["Jorge Luis Borges"], line: "Borges", pal: ["#e6dcc6", "#1b2a49", "#141414"], shape: "split", face: "serif", reading: "ltr", vols: [203], done: 1, seen: 12 },
  { id: "book/rayuela", title: "Rayuela", year: 1963, by: ["Julio Cortázar"], line: "Cortázar", pal: ["#c96f4a", "#f1e3c8", "#1f120c"], shape: "orbit", face: "serif", reading: "ltr", vols: [635] },
  { id: "book/frankenstein", title: "Frankenstein", year: 1818, by: ["Mary Shelley"], line: "Shelley", pal: ["#2b2f4a", "#e3c458", PAPER], shape: "beam", face: "serif", reading: "ltr", vols: [280] },
  { id: "book/solaris", title: "Solaris", year: 1961, by: ["Stanislaw Lem"], line: "Lem", pal: ["#0f5a66", "#e88d5d", PAPER], shape: "sun", face: "sans", reading: "ltr", vols: [204], top: true },
];
