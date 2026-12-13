# Pages for the demo

The demo draws the pages of its works (`../drawings.js`), because their art is not ours to copy.
A work in the public domain shows its own pages instead: they are files in this folder, and the
reader shows them the way the app shows the pages of a volume.

    pages/<slug>/v01/01.webp, 02.webp, …

The work's entry in `../library.js` has `scans: true`, and `vols` counts the files of each volume.
When the first volume here is not volume 1, `first` says which it is, and its folder takes that
number (`v12/`). Its cover goes in `../covers/` as for any work.

- **What may come here:** a work in the public domain in the United States, in Argentina (its
  author died more than 70 years ago) and in Japan, scanned by a source that says the scans are
  free to use. A work under copyright keeps its drawn pages.
- **Credits:** each work has a `CREDITS.md` with the source, its rights statement and the scan
  each page was cut from.
- **Format:** webp, 1000 px high. The landing shows a page about 330 px high, 660 on a 2x screen,
  and the demo on its own about 800.
- **Size:** 12 to 16 pages a work. A page in ink on paper weighs 60 to 100 KB, a page in color
  130 to 200 KB.
- **Spreads:** the reader shows pages 1–2, 3–4 and on side by side, the first of each pair on the
  right for a manga. A spread is two files, its right page first.

Now: `hokusai-manga/` (volume 12, from The Met) and `little-nemo/` (the Sundays of 1905, from
the Internet Archive).
