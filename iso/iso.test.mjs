// Run: node --test iso/iso.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { rawProject, frame, view, backToFront, corners } from './iso.js';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('x goes lower right, y lower left, z straight up', () => {
  const [x1, y1] = rawProject([1, 0, 0]);
  assert.ok(x1 > 0 && y1 > 0);
  const [x2, y2] = rawProject([0, 1, 0]);
  assert.ok(x2 < 0 && y2 > 0);
  const [x3, y3] = rawProject([0, 0, 1]);
  close(x3, 0); close(y3, -1);
});

test('equal steps on x and y have equal screen length', () => {
  const a = Math.hypot(...rawProject([1, 0, 0]));
  const b = Math.hypot(...rawProject([0, 1, 0]));
  close(a, b); close(a, 1);
});

test('frame fits every corner inside the padded width and height', () => {
  const boxes = [{ x: 0, y: 0, z: 0, w: 120, d: 60, h: 40 }, { x: 150, y: 10, z: 0, w: 20, d: 20, h: 80 }];
  const f = frame(boxes, { width: 400, pad: 10 });
  const v = view(f);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const b of boxes) for (const p of corners(b)) {
    const [x, y] = v.at(p);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  close(minX, 10, 1e-6); close(maxX, 390, 1e-6);
  close(minY, 10, 1e-6); assert.ok(maxY <= f.height - 10 + 1e-6);
});

test('move matches projecting the moved point', () => {
  const v = view({ scale: 2, origin: [5, 7] });
  const [dx, dy] = v.move(3, -4, 6);
  const a = v.at([1, 2, 3]);
  const b = v.at([4, -2, 9]);
  close(b[0] - a[0], dx); close(b[1] - a[1], dy);
});

test('backToFront paints the nearer box last', () => {
  const far = { x: 0, y: 0, z: 0, w: 10, d: 10, h: 10, name: 'far' };
  const near = { x: 50, y: 50, z: 0, w: 10, d: 10, h: 10, name: 'near' };
  assert.deepEqual(backToFront([near, far]).map((b) => b.name), ['far', 'near']);
});

test('box returns three closed faces', () => {
  const v = view({ scale: 1, origin: [0, 0] });
  const f = v.box({ x: 0, y: 0, z: 0, w: 10, d: 10, h: 10 });
  for (const k of ['top', 'front', 'side']) assert.match(f[k], /^M.*Z$/);
});
