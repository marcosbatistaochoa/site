// Three home-page drawing variants on one page, each seeded by its own string.
// Run: node iso/variants/build.mjs <out.html>
import { writeFileSync } from 'node:fs';
import { frame, view, backToFront } from '../iso.js';

const [out] = process.argv.slice(2);

// Seeded random numbers: the same seed draws the same picture.
const rngFrom = (seed) => {
  let h = 1779033703 ^ seed.length;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
};

const W = 640;
const solid = (f, cls = '') =>
  `<g class="${cls}"><path class="f" d="${f.front}"/><path class="s" d="${f.side}"/><path class="t" d="${f.top}"/><path class="e" d="${f.edges}"/></g>`;
const etch = (d) => `<path class="k" d="${d}"/>`;
const svgWrap = (h, body, title) =>
  `<svg class="iso" viewBox="0 0 ${W} ${h}" role="img" aria-label="${title}">${body}</svg>`;

// Labels in a row above the drawing, each joined to its part by a straight leader.
const rowLabels = (v, rowH, items) =>
  items.map(({ at, name, value, side = 'start' }) => {
    const [x, y] = v.at(at);
    const tx = side === 'end' ? x - 8 : x + 8;
    return `<line class="ld" x1="${x}" y1="${y}" x2="${x}" y2="${rowH - 6}"/><circle class="an" cx="${x}" cy="${y}" r="2.5"/>` +
      `<text class="nm" x="${tx}" y="15" text-anchor="${side}">${name}</text><text class="vl" x="${tx}" y="31" text-anchor="${side}">${value}</text>`;
  }).join('');

// On a face: a rectangle at fixed y (front) or fixed x (side).
const onFront = (v, Y, x0, x1, z0, z1) => v.poly([[x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0]]);
const onSide = (v, X, y0, y1, z0, z1) => v.poly([[X, y0, z1], [X, y1, z1], [X, y1, z0], [X, y0, z0]]);
const onTop = (v, Z, x, y, w, d) => v.poly([[x, y, Z], [x + w, y, Z], [x + w, y + d, Z], [x, y + d, Z]]);

// ---------- A. Tray: an open case of project modules, active ones raised ----------
function tray(seed) {
  const rnd = rngFrom(seed);
  const enc = { x: 0, y: 0, z: 0, w: 168, d: 112, h: 18 };
  const cols = 4, rows = 3, gap = 5;
  const inX = enc.x + 4, inY = enc.y + 4, inW = enc.w - 8, inD = enc.d - 8, fz = 3;
  const mw = (inW - gap * (cols + 1)) / cols, md = (inD - gap * (rows + 1)) / rows, mh = 9;
  const lifts = { on: 8, half: 4, off: 0 };
  const states = Array.from({ length: cols * rows }, () => 'off');
  const active = 4 + Math.floor(rnd() * 4), waiting = 1 + Math.floor(rnd() * 2);
  const order = states.map((_, i) => i).sort(() => rnd() - 0.5);
  order.slice(0, active).forEach((i) => (states[i] = 'on'));
  order.slice(active, active + waiting).forEach((i) => (states[i] = 'half'));
  const mods = states.map((st, i) => ({
    st, x: inX + gap + (i % cols) * (mw + gap), y: inY + gap + Math.floor(i / cols) * (md + gap), z: fz, w: mw, d: md, h: mh,
  }));
  const units = [0, 1, 2].map((k) => ({ x: 206, y: 34, z: k * 10, w: 46, d: 40, h: 7 }));
  const rowH = 44;
  const f = frame([enc, { ...enc, h: fz + mh + 8 }, ...units], { width: W, pad: 20 });
  const v = view({ scale: f.scale, origin: [f.origin[0], f.origin[1] + rowH] });
  const ob = v.openBox({ ...enc, wall: 4, floor: fz, lift: 6 });
  const { w: EW, d: ED } = enc;
  const vents = Array.from({ length: 12 }, (_, n) => v.line([104 + n * 5, ED, 5], [104 + n * 5, ED, 13])).join('');
  const encEtch = vents + onFront(v, ED, 22, 64, 5, 13) + onSide(v, EW, 12, 50, 5, 13) + onSide(v, EW, 62, 100, 5, 13);
  const modSvg = backToFront(mods).map((m) => {
    const lifted = { ...m, z: m.z + lifts[m.st] };
    const top = m.z + lifts[m.st] + m.h;
    return `<g class="${m.st}">${solid(v.box(lifted))}` +
      etch(onTop(v, top, m.x + 4, m.y + 4, m.w - 8, 5) + v.line([m.x + 4, m.y + m.d - 6, top], [m.x + m.w - 12, m.y + m.d - 6, top])) +
      (m.st === 'off' ? '' : `<path class="lt" d="${onFront(v, m.y + m.d, m.x + m.w - 7, m.x + m.w - 4, lifted.z + 4, lifted.z + 7)}"/>`) + '</g>';
  }).join('');
  const unitSvg = units.map((u) =>
    solid(v.box(u)) + etch(Array.from({ length: 6 }, (_, n) => onFront(v, u.y + u.d, u.x + 5 + n * 6, u.x + 9 + n * 6, u.z + 2, u.z + 5)).join(''))).join('');
  const cable = v.polyline([[EW, 70, 0], [196, 70, 0], [196, 54, 0], [206, 54, 0]]);
  const anchorMod = mods.filter((m) => m.st === 'on').sort((a, b) => a.y - b.y || a.x - b.x)[0];
  const body =
    `<path class="cb" d="${cable}"/>${solid(ob.outer)}${etch(encEtch)}<path class="lt" d="${onFront(v, ED, 10, 14, 7, 11)}"/>` +
    `<defs><clipPath id="tray-cut"><path d="${ob.clip}"/></clipPath></defs>` +
    `<g clip-path="url(#tray-cut)"><path class="s" d="${ob.wallSide}"/><path class="f" d="${ob.wallFront}"/><path class="f" d="${ob.floor}"/><path class="e" d="${ob.wallEdges}"/>${modSvg}</g>` +
    `<path class="e" d="${ob.rim}"/>${unitSvg}` +
    rowLabels(v, rowH, [
      { at: [anchorMod.x + anchorMod.w / 2, anchorMod.y + anchorMod.d / 2, anchorMod.z + lifts.on + anchorMod.h], name: 'Projects', value: `${active} active, ${waiting} waiting` },
      { at: [229, 54, 27], name: 'Server', value: '3 units' },
    ]);
  return svgWrap(f.height + rowH, body, 'An open case of project modules, the active ones raised');
}

// ---------- B. Stack: the system as an exploded view, layer by layer ----------
function stack(seed) {
  const rnd = rngFrom(seed);
  const foot = { x: 0, y: 0, w: 150, d: 104 };
  const gap = 42;
  const layers = [
    { name: 'Hardware', value: 'one laptop, one server', h: 6 },
    { name: 'Server', value: 'always on', h: 6 },
    { name: 'Agents', value: '', h: 6 },
    { name: 'Notes', value: 'written by hand', h: 4 },
  ];
  let z = 0;
  layers.forEach((L) => { L.z = z; z += L.h + gap; });
  const agentsOn = 5 + Math.floor(rnd() * 6);
  layers[2].value = `${agentsOn} of 15 running`;
  const colW = 150, rowPad = 10;
  const topBox = { ...foot, z: layers[3].z, h: layers[3].h };
  const f = frame([{ ...foot, z: 0, h: layers[3].z + layers[3].h }, topBox], { width: W - colW, pad: 20 });
  const v = view({ scale: f.scale, origin: [f.origin[0] + colW, f.origin[1] + rowPad] });
  const parts = [];
  // Hardware: chips standing on the board.
  const L0 = layers[0], z0 = L0.z + L0.h;
  const chips = [[12, 12, 36, 30, 4], [58, 14, 18, 14, 3], [82, 14, 18, 14, 3], [106, 14, 30, 22, 4], [16, 56, 22, 34, 3], [48, 58, 52, 28, 5], [110, 60, 26, 30, 3]];
  // Server: two rows of drive modules.
  const L1 = layers[1], z1 = L1.z + L1.h;
  const drives = Array.from({ length: 10 }, (_, i) => [10 + (i % 5) * 27, 14 + Math.floor(i / 5) * 42, 22, 34, 9]);
  // Agents: cubes, the running ones in the accent.
  const L2 = layers[2], z2 = L2.z + L2.h;
  const cubeOrder = Array.from({ length: 15 }, (_, i) => i).sort(() => rnd() - 0.5).slice(0, agentsOn);
  const cubes = Array.from({ length: 15 }, (_, i) => ({ i, x: 12 + (i % 5) * 27, y: 12 + Math.floor(i / 5) * 30, z: z2, w: 14, d: 14, h: 12, on: cubeOrder.includes(i) }));
  const L3 = layers[3], z3 = L3.z + L3.h;

  const slab = (L) => solid(v.box({ ...foot, z: L.z, h: L.h }));
  parts.push(slab(L0));
  parts.push(backToFront(chips.map(([x, y, w, d, h]) => ({ x, y, z: z0, w, d, h }))).map((c) =>
    solid(v.box(c)) + etch(Array.from({ length: Math.floor(c.w / 5) }, (_, n) => v.line([c.x + 3 + n * 5, c.y + c.d, z0], [c.x + 3 + n * 5, c.y + c.d + 2, z0])).join(''))).join(''));
  parts.push(slab(L1));
  parts.push(backToFront(drives.map(([x, y, w, d, h]) => ({ x, y, z: z1, w, d, h }))).map((c) =>
    solid(v.box(c)) + etch(onTop(v, z1 + c.h, c.x + 4, c.y + 4, c.w - 8, 5))).join(''));
  parts.push(slab(L2));
  parts.push(backToFront(cubes).map((c) => `<g class="${c.on ? 'on' : ''}">${solid(v.box(c))}</g>` +
    (c.on ? `<path class="lt" d="${onTop(v, z2 + c.h, c.x + 5, c.y + 5, 4, 4)}"/>` : '')).join(''));
  parts.push(slab(L3));
  const lines = Array.from({ length: 7 }, (_, n) => {
    const len = 60 + Math.floor(rngFrom(seed + n)() * 60);
    return v.line([14, 18 + n * 11, z3], [14 + len, 18 + n * 11, z3]);
  }).join('');
  parts.push(etch(lines + v.poly([[128, 0, z3], [150, 0, z3], [150, 22, z3]])));

  // Labels in a column on the left, each level with its layer, leaders run out sideways.
  const labels = layers.map((L) => {
    const [ax, ay] = v.at([0, foot.d, L.z + L.h / 2]);
    const tx = colW - 26;
    return `<line class="ld" x1="${ax}" y1="${ay}" x2="${tx + 8}" y2="${ay}"/><circle class="an" cx="${ax}" cy="${ay}" r="2.5"/>` +
      `<text class="nm" x="${tx}" y="${ay - 4}" text-anchor="end">${L.name}</text><text class="vl" x="${tx}" y="${ay + 12}" text-anchor="end">${L.value}</text>`;
  }).join('');
  return svgWrap(f.height + rowPad, parts.join('') + labels, 'The system as an exploded stack: hardware, server, agents and notes');
}

// ---------- C. Desk: laptop, home server and phone on one surface ----------
export function desk(seed, opts = {}) {
  const rnd = rngFrom(seed);
  const base = { x: 0, y: 22, z: 0, w: 104, d: 68, h: 4 };
  const screen = { x: 0, y: 18, z: 2, w: 104, d: 4, h: 66 };
  const server = { x: 136, y: 0, z: 0, w: 44, d: 58, h: 64 };
  const phone = { x: 120, y: 72, z: 0, w: 24, d: 44, h: 2.5 };
  const lit = 3 + Math.floor(rnd() * 4);
  const rowH = opts.labels === false ? 0 : 44;
  const f = frame([base, screen, server, phone], { width: W, pad: 20 });
  const v = view({ scale: f.scale, origin: [f.origin[0], f.origin[1] + rowH] });
  const sy = screen.y + screen.d, bz = base.z + base.h;
  // Screen: display inset, lines of text, a few in the accent.
  const disp = onFront(v, sy, 5, 99, 10, 63);
  const codeLines = Array.from({ length: 8 }, (_, n) => {
    const x0 = 12 + (n % 3 === 1 ? 8 : 0) + (n % 3 === 2 ? 16 : 0);
    const len = 20 + Math.floor(rnd() * 50);
    return { d: v.line([x0, sy, 56 - n * 5.5], [x0 + len, sy, 56 - n * 5.5]), acc: n === 2 || n === 5 };
  });
  // Keyboard: rows of keys; trackpad.
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) keys.push(onTop(v, bz, 9 + c * 6.8, 28 + r * 7, 5.2, 5.2));
  const pad = onTop(v, bz, 38, 62, 28, 18);
  // Server front: drive slots, lights; side: vents.
  const SY = server.y + server.d, SX = server.x + server.w;
  const slots = [0, 1, 2, 3].map((n) => onFront(v, SY, 142, 174, 44 - n * 9, 50 - n * 9)).join('');
  const lights = Array.from({ length: 6 }, (_, i) => `<path class="${i < lit ? 'lt' : 'k'}" d="${onFront(v, SY, 143 + i * 5, 146 + i * 5, 54, 57)}"/>`).join('');
  const vents = Array.from({ length: 10 }, (_, n) => v.line([SX, 8 + n * 4.5, 14], [SX, 8 + n * 4.5, 50])).join('');
  // Phone: screen and two notification bars.
  const pz = phone.z + phone.h;
  const phoneEtch = onTop(v, pz, phone.x + 2, phone.y + 3, phone.w - 4, phone.d - 7) + onTop(v, pz, phone.x + 5, phone.y + 8, 14, 5) + onTop(v, pz, phone.x + 5, phone.y + 16, 14, 5);
  const cable = v.polyline([[104, 60, 0], [120, 60, 0], [120, 30, 0], [136, 30, 0]]);
  const body =
    `<path class="cb" d="${cable}"/>` +
    solid(v.box(screen)) + etch(disp) + codeLines.map((l) => `<path class="${l.acc ? 'ac' : 'k'}" d="${l.d}"/>`).join('') +
    solid(v.box(base)) + etch(keys.join('') + pad) +
    solid(v.box(server)) + etch(slots + vents) + lights +
    solid(v.box(phone)) + etch(phoneEtch) +
    (opts.labels === false ? "" : rowLabels(v, rowH, [
      { at: [52, sy, 66], name: 'Laptop', value: 'where the work happens' },
      { at: [158, 29, 64], name: 'Server', value: opts.serverValue ?? `${lit} of 6 services up` },
    ]));
  return svgWrap(f.height + rowH, body, 'A laptop, a home server and a phone on one desk');
}

const variants = [
  { key: 'tray', title: 'Tray', seed: 'k7Qm2x', note: 'An open case of project modules. Active projects rise out of their bays; waiting ones sit half-way with a dashed top.', draw: tray },
  { key: 'stack', title: 'Stack', seed: 'Zx3pLw', note: 'The whole system pulled apart in layers: hardware, server, agents, notes. Running agents light up.', draw: stack },
  { key: 'desk', title: 'Desk', seed: 'Ra9wT4', note: 'The working setup as objects: laptop, home server, phone. Server lights follow how many services are up.', draw: desk },
];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Home page drawings</title>
<meta name="claude:search" content="Three isometric line drawings proposed for a personal website's home page, each shown under the site name as it would appear. Thin grey technical line art with one blue accent: an open tray of modules, an exploded stack of layers, and a desk with a laptop, server and phone. Pick one by eye.">
<style>
:root{color-scheme:light dark;--paper:light-dark(#fdfdfb,#16171a);--ink:light-dark(#222,#ececec);--accent:light-dark(#1a4f8b,#86b6f0);--muted:light-dark(#666,#a0a0a0);
--top:light-dark(var(--paper),color-mix(in oklab,var(--paper),var(--ink) 14%));
--front:color-mix(in oklab,var(--paper),var(--ink) light-dark(3%,9%));
--front:light-dark(color-mix(in oklab,var(--paper),var(--ink) 3%),color-mix(in oklab,var(--paper),var(--ink) 9%));
--side:light-dark(color-mix(in oklab,var(--paper),var(--ink) 7%),color-mix(in oklab,var(--paper),var(--ink) 5%));
--edge:light-dark(color-mix(in oklab,var(--paper),var(--ink) 32%),color-mix(in oklab,var(--paper),var(--ink) 45%));
--etch:light-dark(color-mix(in oklab,var(--paper),var(--ink) 16%),color-mix(in oklab,var(--paper),var(--ink) 26%))}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 Georgia,"Times New Roman",serif;overflow-x:clip}
header,section{max-width:44rem;margin:0 auto;padding:0 max(20px,4vw)}
header{padding-top:3.5rem;padding-bottom:1rem}
header h1{font-weight:normal;font-size:2.1rem;line-height:1.1;margin:0 0 .6rem}
header p{margin:0;color:var(--muted)}
section{padding-top:3rem;padding-bottom:3rem;border-top:1px solid var(--etch)}
h2{font-weight:normal;font-size:1.6rem;line-height:1.1;margin:0 0 .3rem}
.pick{font:15px/1.4 system-ui,sans-serif;color:var(--muted);margin:0 0 1.6rem}
.mock{margin:0}
.mock h3{font-weight:normal;font-size:2rem;margin:0 0 .4rem}
.mock p{margin:0 0 1.5rem}
svg.iso{display:block;width:100%;height:auto;font:11px system-ui,sans-serif;stroke-width:1;stroke-linejoin:round;stroke-linecap:round}
.iso .t{fill:var(--top)}.iso .f{fill:var(--front)}.iso .s{fill:var(--side)}
.iso .e{fill:none;stroke:var(--edge)}.iso .k{fill:none;stroke:var(--etch)}
.iso .cb,.iso .ld{fill:none;stroke:var(--edge)}
.iso .an{fill:var(--paper);stroke:var(--edge)}
.iso .nm{fill:var(--muted)}.iso .vl{fill:var(--ink)}
.iso .lt{fill:var(--accent);stroke:none}.iso .ac{fill:none;stroke:var(--accent)}
.iso .on,.iso .half{--top:color-mix(in oklab,var(--paper),var(--accent) 8%);--front:color-mix(in oklab,var(--paper),var(--accent) 16%);--side:color-mix(in oklab,var(--paper),var(--accent) 26%);--edge:var(--accent)}
.iso .half .t{stroke:var(--accent);stroke-dasharray:2.5 2.5}
.iso .off{--edge:var(--etch)}
footer{max-width:44rem;margin:0 auto;padding:1rem max(20px,4vw) 3rem;font:14px/1.4 system-ui,sans-serif;color:var(--muted)}
</style>
</head>
<body>
<header>
<h1>Three drawings for the home page</h1>
<p>Each one sits under your name the way it would on marcosbatistaochoa.com. Pick the one you like at a glance.</p>
</header>
${variants.map((x) => `<section id="${x.key}">
<h2>${x.title}</h2>
<p class="pick">${x.note} Seed ${x.seed}.</p>
<div class="mock"><h3>Marcos Batista Ochoa</h3><p>More here soon.</p>${x.draw(x.seed)}</div>
</section>`).join('\n')}
<footer>Label numbers are samples. Drawn with our own isometric code (site/iso), every point computed from world coordinates.</footer>
</body>
</html>
`;
if (out) writeFileSync(out, html, { encoding: "utf-8" });
