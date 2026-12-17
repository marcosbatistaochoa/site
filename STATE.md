# Where this is

Last updated 2026-12-16. Current state only, under 80 lines. When this file
and `AGENTS.md` disagree about today, this file wins. Work in flight lives in
`threads/`.

Live: `marcosbatistaochoa.com`, a home page and the privacy policy, served
from dabox by Caddy since 2026-10-12 (commit 285a4ff).

## Next, in order

1. **Isometric drawings** (thread closed 2026-12-16; its file is in git at
   ccb89d6). Live: the Desk drawing under "Under construction", no labels
   (`node iso/home.mjs` refills it between the `<!-- desk -->` markers).
   `iso/iso.js` is our own kernel (Smintfy's has no licence);
   `iso/variants/build.mjs` draws Tray, Stack and Desk (private page
   https://claude.ai/artifact/WTMSX8XUXxUVa8tmL2vT6m). The user liked Tray
   and Desk most; that style is the bar. Open, when the user asks: Tray
   above a future projects section; animation (lights on in order, parts
   rising, `prefers-reduced-motion` respected).
2. **Fold the site into `ai-system/server/setup.sh`** when dabox is rebuilt
   (ai-system STATE.md item 1). Until then a rebuild loses the site until
   `bash deploy/deploy.sh` is rerun.

## Blocked

Nothing.

## Open questions

- What the full site holds beyond the home page. The user has not said.

## Dead ends and mistakes

- Chrome headless screenshots crop when `--window-size` is shorter than the
  SVG; read the SVG height first (2026-12-16).

## Decided

Self-host on dabox with Caddy, not GitHub Pages (the user, 2026-10-12;
`AGENTS.md`).

## Shelved

No `BACKBURNER.md` yet.
