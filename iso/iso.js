// Isometric projection for SVG line drawings. Our own code, written for this
// site on 2026-12-16; no dependencies, runs in Node and in the browser.
//
// World axes: x runs to the lower right on screen, y to the lower left, z up.
// The viewer looks down from the corner with the largest x and y, so a box
// shows its top, its +y face ("front", lower left) and its +x face ("side",
// lower right). Units are world units; `frame()` turns them into pixels.

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

const fmt = (n) => (Math.round(n * 100) / 100).toString();

/** Project a world point at scale 1 with no offset. */
export function rawProject([x, y, z]) {
  return [(x - y) * COS30, (x + y) * SIN30 - z];
}

/** The eight corners of a box {x, y, z, w, d, h}. */
export function corners({ x, y, z, w, d, h }) {
  const out = [];
  for (const cx of [x, x + w]) for (const cy of [y, y + d]) for (const cz of [z, z + h]) out.push([cx, cy, cz]);
  return out;
}

/**
 * Scale and origin that fit every box into `width` pixels, with `pad` pixels
 * around. Pass each moving part at every position it can reach.
 * Returns { scale, origin: [ox, oy], width, height }.
 */
export function frame(boxes, { width, pad = 16 } = {}) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const b of boxes) {
    for (const p of corners(b)) {
      const [sx, sy] = rawProject(p);
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    }
  }
  const scale = (width - 2 * pad) / (maxX - minX);
  return {
    scale,
    origin: [pad - minX * scale, pad - minY * scale],
    width,
    height: Math.ceil((maxY - minY) * scale + 2 * pad),
  };
}

/** Painter's order: things further from the viewer first. */
export function backToFront(items, boxOf = (b) => b) {
  const key = (it) => {
    const b = boxOf(it);
    return b.x + b.w / 2 + b.y + b.d / 2 + b.z + b.h / 2;
  };
  return [...items].sort((a, b) => key(a) - key(b));
}

/** A view: every drawing helper bound to one scale and origin. */
export function view({ scale, origin: [ox, oy] }) {
  const at = (p) => {
    const [sx, sy] = rawProject(p);
    return [ox + sx * scale, oy + sy * scale];
  };

  const path = (pts, closed = true) =>
    pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p[0])} ${fmt(p[1])}`).join('') + (closed ? 'Z' : '');

  /** A flat polygon given in world points. */
  const poly = (worldPts) => path(worldPts.map(at));

  /** A straight line between two world points. */
  const line = (a, b) => path([at(a), at(b)], false);

  /** A polyline through world points, open. */
  const polyline = (worldPts) => path(worldPts.map(at), false);

  /**
   * The three visible faces of a box, unstroked, plus `edges`: its outline and
   * the three creases at the near top corner, stroked once so lines never double.
   */
  const box = ({ x, y, z, w, d, h }) => {
    const X = x + w, Y = y + d, Z = z + h;
    return {
      top: poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]),
      front: poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]),
      side: poly([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]),
      edges:
        poly([[x, y, Z], [X, y, Z], [X, y, z], [X, Y, z], [x, Y, z], [x, Y, Z]]) +
        line([X, Y, Z], [X, Y, z]) + line([X, Y, Z], [x, Y, Z]) + line([X, Y, Z], [X, y, Z]),
    };
  };

  /** Convex hull of screen points, as a closed path. */
  const hull = (pts) => {
    const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (list) => {
      const out = [];
      for (const q of list) {
        while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
        out.push(q);
      }
      out.pop();
      return out;
    };
    return path([...half(p), ...half([...p].reverse())]);
  };

  /**
   * A box with its lid off. Paint in this order: `outer` faces and edges, then
   * inside a clip of `clip`: `wallFront`, `wallSide`, `floor`, `wallEdges`, the contents,
   * then `rim`. `lift` is how far contents may rise above the walls; the clip
   * lets them show above the rim and hides them behind the near walls.
   * `inside` is the box contents stand in.
   */
  const openBox = ({ x, y, z, w, d, h, wall = 4, floor = 4, lift = 0 }) => {
    const X = x + w, Y = y + d, Z = z + h;
    const ix = x + wall, iy = y + wall, IX = X - wall, IY = Y - wall, fz = z + floor;
    const hole = [[ix, iy, Z], [IX, iy, Z], [IX, IY, Z], [ix, IY, Z]];
    const raised = hole.map(([a, b, c]) => [a, b, c + lift]);
    const outer = box({ x, y, z, w, d, h });
    return {
      outer: { ...outer, top: outer.top + poly(hole) },
      // The far inner walls: one faces +y (shade like a front), one +x (like a side).
      wallFront: poly([[ix, iy, fz], [IX, iy, fz], [IX, iy, Z], [ix, iy, Z]]),
      wallSide: poly([[ix, iy, fz], [ix, IY, fz], [ix, IY, Z], [ix, iy, Z]]),
      floor: poly([[ix, iy, fz], [IX, iy, fz], [IX, IY, fz], [ix, IY, fz]]),
      wallEdges: line([ix, iy, fz], [ix, iy, Z]) + line([ix, iy, fz], [IX, iy, fz]) + line([ix, iy, fz], [ix, IY, fz]),
      rim: poly(hole),
      clip: hull([...hole, ...raised].map(at)),
      inside: { x: ix, y: iy, z: fz, w: IX - ix, d: IY - iy, h: Z - fz },
    };
  };

  /**
   * A circle of radius r on a plane through `center`.
   * plane 'z' lies on a top, 'y' on a front face, 'x' on a side face.
   */
  const circlePts = (plane, [cx, cy, cz], r, n = 48) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 2 * Math.PI;
      const u = r * Math.cos(t), v = r * Math.sin(t);
      if (plane === 'z') return [cx + u, cy + v, cz];
      if (plane === 'y') return [cx + u, cy, cz + v];
      return [cx, cy + u, cz + v];
    });
  const circle = (plane, center, r, n) => poly(circlePts(plane, center, r, n));

  /** An upright cylinder standing on z: { body, top }. */
  const cylinder = ({ x, y, z, r, h }) => {
    const rx = r * scale * Math.SQRT2 * COS30;
    const ry = r * scale * Math.SQRT2 * SIN30;
    const [bx, by] = at([x, y, z]);
    const [tx, ty] = at([x, y, z + h]);
    const body =
      `M${fmt(tx - rx)} ${fmt(ty)}L${fmt(bx - rx)} ${fmt(by)}` +
      `A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(bx + rx)} ${fmt(by)}` +
      `L${fmt(tx + rx)} ${fmt(ty)}Z`;
    const top =
      `M${fmt(tx - rx)} ${fmt(ty)}A${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(tx + rx)} ${fmt(ty)}` +
      `A${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(tx - rx)} ${fmt(ty)}Z`;
    return { body, top };
  };

  /** The screen translate that moves a part by a world offset. */
  const move = (dx, dy, dz) => [(dx - dy) * COS30 * scale, ((dx + dy) * SIN30 - dz) * scale];

  return { at, path, poly, line, polyline, box, openBox, hull, circle, circlePts, cylinder, move, scale };
}
