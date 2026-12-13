# Pages for the demo

The demo draws the pages of its works (`../drawings.js`), because their art is not ours to copy.
A work whose pages may be shared shows its own instead: they are files in this folder, and the
reader shows them the way the app shows the pages of a volume.

    pages/<slug>/v01/01.webp, 02.webp, …
    pages/<slug>/v31/es/01.webp, … and v31/en/01.webp, …     a work in two languages

The work's entry in `../library.js` has `scans: true`, and `vols` counts the files of each volume.
When the first volume or episode here is not number 1, `first` says which it is, and its folder
takes that number (`v31/`). A work with `editions` has a folder for each language; the demo shows
the first unless its address asks for another, and the English landing asks for English
(`?lang=en`). Its cover goes in `../covers/` as for any work.

- **What may come here:** a work in the public domain in the United States, in Argentina (its
  author died more than 70 years ago) and in Japan, or one its author gives under CC0, CC BY or
  CC BY-SA. Either way from an official source, a museum's open access or the author's own site,
  and nothing behind a bot check. A work under copyright keeps its drawn pages.
- **Credits:** each work has a `CREDITS.md` with the source, its rights statement or license, what
  was changed and the file each page comes from. A license that asks for credit gets it under the
  landing's reader too.
- **Format:** webp, 1000 px high. The landing shows a page about 330 px high, 660 on a 2x screen,
  and the demo on its own about 800.
- **Size:** about 1 MB a work: the 16 pages of a book, or the 7 of an episode in each language.
- **Spreads:** the reader shows pages 1–2, 3–4 and on side by side, the first of each pair on the
  right for a manga. A spread is two files, its right page first.

Here now:

- `hokusai-manga/`: volume 12, from The Met (public domain).
- `little-nemo/`: the Sundays of 1905, from the Internet Archive (public domain).
- `pepper-carrot/`: episode 31, in Spanish and English, from peppercarrot.com (CC BY 4.0).
- `hyakki-gadan/`: Kyōsai's book of demons, from The Met (public domain).
