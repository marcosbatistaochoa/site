// Put the Desk drawing into index.html, between the <!-- desk --> markers.
// Run from the repo root: node iso/home.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { desk } from './variants/build.mjs';

const svg = desk('Ra9wT4', { serverValue: 'always on' });
const page = readFileSync('index.html', 'utf-8');
const next = page.replace(/<!-- desk -->[\s\S]*<!-- \/desk -->/, `<!-- desk -->\n${svg}\n<!-- /desk -->`);
if (next === page && !page.includes(svg)) throw new Error('index.html has no <!-- desk --> markers');
writeFileSync('index.html', next, { encoding: 'utf-8' });
