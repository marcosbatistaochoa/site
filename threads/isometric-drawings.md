# Isometric drawings for the site

Session: 3fb890c7-79d0-47b8-9b16-1f236bddb9e3

Updated 2026-12-16.

## State

- The user liked the Smintfy isometric-technical-drawing skill (verified,
  `ai-system/docs/research/links/2026-12-16-isometric-technical-drawing.md`)
  but it has no licence, so we wrote our own kernel: `iso/iso.js`
  (projection, frame, box, cylinder, circle on any face, move, back-to-front
  sort). 6 tests pass. Not copied from their `isometric.js` (never opened).
- `iso/examples/server.mjs` draws a server with service lights driven by a
  number, plus a disk stack. Rendered at 0, 5 and 8 lights and checked.
- Nothing deployed. The live site is unchanged.

## Next

1. Option 1 from the user: three variants of a drawing for the home page on
   one private artifact page, user picks by eye.
2. Then animation (lights turning on in order, parts rising), CSS or small JS,
   with `prefers-reduced-motion` respected.

## Dead ends

- Chrome headless screenshots crop if `--window-size` height is smaller than
  the SVG height; read the height from the SVG first.
