# Isometric drawings for the site

Session: 3fb890c7-79d0-47b8-9b16-1f236bddb9e3

Updated 2026-12-16.

## State

- Smintfy isometric skill verified but unlicensed
  (`ai-system/docs/research/links/2026-12-16-isometric-technical-drawing.md`),
  so `iso/iso.js` is our own kernel: projection, frame, box with single-stroke
  edges, open box with clip hull, cylinder, circles on faces, move, sort. 6 tests pass.
- The user called the first example (`iso/examples/server.mjs`) ugly and
  unprofessional. Fixes in the variants: lighter tones (faces 0/3/7% ink,
  edges 32%, etch 16%), outline stroked once, flatter proportions, more
  face detail, labels in a row or a side column.
- `iso/variants/build.mjs <out.html>` writes the variants page: Tray (seed
  k7Qm2x), Stack (Zx3pLw), Desk (Ra9wT4), in the site's colours, light and
  dark. Private artifact: https://claude.ai/artifact/WTMSX8XUXxUVa8tmL2vT6m
  (slug ee86f4ac-24d0-4a29-96c6-498b78ea8cae). Nothing deployed.

## Next

1. The user liked all three, Tray and Desk most (2026-12-16); this style is
   the bar for any later drawing. Chosen: option 3. Desk is live on the home
   page since 2026-12-16 (`node iso/home.mjs` refills it between the
   `<!-- desk -->` markers; no labels (the user, 2026-12-16: "remove the labels for now");
   `desk(seed, { labels: false })`). Tray waits for a
   projects section. Then refine it and put it on
   `index.html`; deploy only on the user's yes.
2. Animation: lights on in order, modules rising, layers assembling, with
   `prefers-reduced-motion` respected.

## Dead ends

- Chrome headless screenshots crop if `--window-size` is shorter than the SVG.
- Headless Chrome renders in dark mode here; add `data-theme="light"` to check light.
