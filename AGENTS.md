# site

Marcos's personal website, `marcosbatistaochoa.com`. Status (2026-10-12):
minimum version, a home page and the privacy policy Google requires for the
budget app's sign-in. The full site comes later.

## Rules

- Static files only (`index.html`, `privacy.html`), self-hosted on dabox
  by Caddy (the user's choice, 2026-10-12: full control, no host in
  between). Publish with `bash deploy/deploy.sh`: files to
  `/srv/site/site`, `deploy/site.caddy` to `/etc/caddy/sites/site.caddy`,
  previous file restored if Caddy rejects the new one. Same pattern as
  `adriana-letter/deploy/`.
- Not yet in `ai-system/server/setup.sh`: a dabox rebuild loses the site
  until `deploy/deploy.sh` is rerun. Fold in when dabox is rebuilt
  (ai-system STATE.md item 1).
- DNS is at Cloudflare (the user's account): A `@` and A `www` ->
  15.204.235.7, "DNS only" (grey cloud) so Caddy gets the certificate.
  Each app gets its own subdomain on dabox.
- `privacy.html` must match what the apps actually do. Change an app's data
  use, change this page in the same piece of work.
- No secrets, no AIER data, nothing private about anyone.
- Illustrations: `iso/iso.js` is our own isometric SVG kernel (written
  2026-12-16, no licence ties). Test with `node --test iso/iso.test.mjs`;
  `iso/examples/server.mjs <out.svg> <n>` draws a server with n of 8 lights
  lit. Colours come from CSS variables (`--paper`, `--ink`, `--accent`).
  Render every drawing to PNG and look at it before it ships. Drawing style
  rules we follow came from the checked Smintfy skill:
  `ai-system/docs/research/links/2026-12-16-isometric-technical-drawing.md`.
