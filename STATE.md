# Where this is

Last updated 2026-12-16. Current state only, under 80 lines. When this file
and `AGENTS.md` disagree about today, this file wins. Work in flight lives in
`threads/`.

Live: `marcosbatistaochoa.com`, a home page and the privacy policy, served
from dabox by Caddy since 2026-10-12 (commit 285a4ff).

## Next, in order

1. **Isometric drawings for the site** (`threads/isometric-drawings.md`). Desk drawing live on the home page 2026-12-16; Tray waits for a projects section; animation next.
   Our own kernel `iso/iso.js` and a server example exist (aeba078). Next:
   three variants of a home-page drawing on one private page, the user picks
   by eye; then animation.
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
