# Covers for the demo

Each work of the landing's demo shows its own cover, linked from another site: anime and manga
from AniList (where archivist itself looks them up), series from TVmaze, books and comics from
Open Library, films from Wikipedia. The links are in `links.js`; the pictures are not in this
repository, they load from those sites, and the landing names the four under the shelf. TVmaze's
licence asks for that link back.

Under the links, every cover is also drawn from data (`../library.js`): a title, a small line,
three colors and a shape. The drawing shows when a work has no link or its link does not load.

A file in this folder named by a work's slug takes the place of its link.

The works with pages of their own (`../pages/`) have their covers here as files, cut from the
same pages and credited in the same `CREDITS.md`; the table below marks them.

Copy the file in:

    docs/demo/covers/akira.jpg

and run, from the repository's root:

    node scripts/demo-covers.mjs

It rewrites `manifest.js` from the files that are here. The demo asks only for the files the
manifest names, so a work without a file keeps its link and nothing is requested from this folder
for it. Run it again after removing or renaming a file. To change a link or drop it, edit
`links.js`.

- **Format:** `.jpg` or `.webp`. When a work has both, the `.webp` is used.
- **Shape:** 2:3, upright. Any other shape is cropped around its middle.
- **Size:** 480 × 720 px. A tile of the shelf is 157 × 236 px, so 314 × 472 on a 2x screen; the
  largest a cover is shown is 230 × 345 px, on the work's page and on top of the home.
- **Where it shows:** the tile, the work's page with its volumes, and the "Seguir" card. The title
  under the tile, the progress line and the kind stay as they are. Pages and frames stay drawn,
  except the pages in `../pages/`.

The folder is published with the landing: a file here is served at `/demo/covers/<file>`.

## Slugs

| Kind | Work | File name |
| --- | --- | --- |
| Film | Blade Runner | `blade-runner` |
| Film | Alien | `alien` |
| Film | Metropolis | `metropolis` |
| Film | Casablanca | `casablanca` |
| Film | Stalker | `stalker` |
| Film | Rashomon | `rashomon` |
| Series | Breaking Bad | `breaking-bad` |
| Series | Twin Peaks | `twin-peaks` |
| Series | The Wire | `the-wire` |
| Series | Severance | `severance` |
| Series | Chernobyl | `chernobyl` |
| Series | Mr. Robot | `mr-robot` |
| Anime | Cowboy Bebop | `cowboy-bebop` |
| Anime | Neon Genesis Evangelion | `neon-genesis-evangelion` |
| Anime | Serial Experiments Lain | `serial-experiments-lain` |
| Anime | Samurai Champloo | `samurai-champloo` |
| Anime | Mushishi | `mushishi` |
| Anime | Planetes | `planetes` |
| Manga | Akira | `akira` |
| Manga | Berserk | `berserk` |
| Manga | Blame! | `blame` |
| Manga | Monster | `monster` |
| Manga | Nausicaä | `nausicaa` |
| Manga | Vagabond | `vagabond` |
| Manga | Hokusai Manga | `hokusai-manga` (a file) |
| Manga | Hyakki Gadan | `hyakki-gadan` (a file) |
| Comic | Watchmen | `watchmen` |
| Comic | Maus | `maus` |
| Comic | The Sandman | `the-sandman` |
| Comic | El Eternauta | `el-eternauta` |
| Comic | Persepolis | `persepolis` |
| Comic | Saga | `saga` |
| Comic | Little Nemo in Slumberland | `little-nemo` (a file) |
| Comic | Pepper&Carrot | `pepper-carrot` (a file) |
| Book | Dune | `dune` |
| Book | Neuromancer | `neuromancer` |
| Book | Ficciones | `ficciones` |
| Book | Rayuela | `rayuela` |
| Book | Frankenstein | `frankenstein` |
| Book | Solaris | `solaris` |

The slug is the second half of a work's `id` in `../library.js`; a work added there takes a cover
the same way.
