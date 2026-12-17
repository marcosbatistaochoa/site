// A small home server with eight service lights and a disk stack beside it.
// One lit light is one service running.
// Run: node iso/examples/server.mjs <out.svg> [running=5]
import { writeFileSync } from 'node:fs';
import { frame, view } from '../iso.js';

const [out, runningArg = '5'] = process.argv.slice(2);
const running = Math.max(0, Math.min(8, Number(runningArg)));

const chassis = { x: 0, y: 0, z: 0, w: 160, d: 70, h: 44 };
const disks = [0, 1, 2].map((k) => ({ x: 215, y: 30, z: k * 12, r: 20, h: 9 }));
const diskBox = ({ x, y, z, r, h }) => ({ x: x - r, y: y - r, z, w: 2 * r, d: 2 * r, h });

const labelRow = 44;
const f = frame([chassis, ...disks.map(diskBox)], { width: 640, pad: 18 });
const v = view({ scale: f.scale, origin: [f.origin[0], f.origin[1] + labelRow] });
const W = 640, H = f.height + labelRow;

const solid = (faces, cls = '') =>
  `<g class="${cls}"><path class="side" d="${faces.side}"/><path class="front" d="${faces.front}"/><path class="top" d="${faces.top}"/></g>`;

// Front face (y = d): two drive bays, eight lights, a power button.
const D = chassis.d, X = chassis.w;
const onFront = (x0, x1, z0, z1) => v.poly([[x0, D, z1], [x1, D, z1], [x1, D, z0], [x0, D, z0]]);
const onSide = (y0, y1, z0, z1) => v.poly([[X, y0, z1], [X, y1, z1], [X, y1, z0], [X, y0, z0]]);

const bays = [8, 50].map((x0) => onFront(x0, x0 + 36, 8, 34)).join('');
const bayHandles = [8, 50].map((x0) => v.line([x0 + 6, D, 14], [x0 + 30, D, 14])).join('');
const lights = Array.from({ length: 8 }, (_, i) => {
  const x0 = 100 + i * 6.5;
  return `<path class="${i < running ? 'lit' : 'unlit'}" d="${onFront(x0, x0 + 4, 30, 34)}"/>`;
}).join('');
const power = v.circle('y', [146, D, 12], 4);

// Side face (x = w): vents and a fan.
const vents = Array.from({ length: 9 }, (_, n) => v.line([X, 6 + n * 4, 8], [X, 6 + n * 4, 36])).join('');
const fan = v.circle('x', [X, 52, 22], 12) + v.circle('x', [X, 52, 22], 4);

// Top: a seam and four screws.
const seam = v.line([0, 35, chassis.h], [chassis.w, 35, chassis.h]);
const screws = [[6, 6], [154, 6], [6, 64], [154, 64]].map(([x, y]) => v.circle('z', [x, y, chassis.h], 1.6, 16)).join('');

// Cable on the ground, square turns, painted first.
const cable = v.polyline([[160, 45, 0], [195, 45, 0], [195, 30, 0]]);

const label = ([x, y], name, value) => `
  <line class="leader" x1="${x}" y1="${y}" x2="${x}" y2="${labelRow - 4}"/>
  <circle class="anchor" cx="${x}" cy="${y}" r="2.5"/>
  <text class="name" x="${x + 8}" y="16">${name}</text>
  <text class="value" x="${x + 8}" y="32">${value}</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<style>
  .iso {
    --paper: #fff; --ink: #1a1a1a; --accent: #1f6feb;
    --c-top: var(--paper);
    --c-front: color-mix(in oklab, var(--paper), var(--ink) 4%);
    --c-side: color-mix(in oklab, var(--paper), var(--ink) 9%);
    --c-line: color-mix(in oklab, var(--paper), var(--ink) 40%);
    --c-etch: color-mix(in oklab, var(--paper), var(--ink) 20%);
    font: 12px system-ui, sans-serif; stroke-width: 1; stroke-linejoin: round; stroke-linecap: round;
  }
  .top { fill: var(--c-top); stroke: var(--c-line); }
  .front { fill: var(--c-front); stroke: var(--c-line); }
  .side { fill: var(--c-side); stroke: var(--c-line); }
  .body { fill: var(--c-side); stroke: var(--c-line); }
  .etch { fill: none; stroke: var(--c-etch); }
  .cable, .leader { fill: none; stroke: var(--c-line); }
  .lit { fill: var(--accent); stroke: var(--accent); }
  .unlit { fill: none; stroke: var(--c-etch); }
  .anchor { fill: var(--paper); stroke: var(--c-line); }
  .name { fill: color-mix(in oklab, var(--paper), var(--ink) 55%); }
  .value { fill: var(--ink); font-variant-numeric: tabular-nums; }
</style>
<path class="cable" d="${cable}"/>
${solid(v.box(chassis))}
<path class="etch" d="${bays}${bayHandles}${power}${vents}${fan}${seam}${screws}"/>
${lights}
${disks.map((c) => { const p = v.cylinder(c); return `<path class="body" d="${p.body}"/><path class="top" d="${p.top}"/>`; }).join('')}
${label(v.at([114, D, 34]), 'Server', `${running} of 8 services up`)}
${label(v.at([215, 30, 33]), 'Storage', '3 disks')}
</svg>
`;
writeFileSync(out, svg, { encoding: 'utf-8' });
