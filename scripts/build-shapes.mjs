// Formes pleines et tracés réels de la scène :
//  - contours du logo EPITECH      -> lettres usinées
//  - relief de Tahiti              -> une plaque par courbe de niveau
//  - Paris (OpenStreetMap)         -> la Seine et les grands axes
// Usage : npm run data (à lancer après build-data.mjs)
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { contours } from 'd3-contour';

const out = (name, data) => {
  const s = JSON.stringify(data);
  fs.writeFileSync(`src/experience/data/${name}.json`, s);
  console.log(name, (s.length / 1024).toFixed(1), 'ko');
};

function simplify(pts, eps) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, L = Math.hypot(dx, dy);
    let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) {
      const d = L < 1e-9 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L;
      if (d > far) { far = d; at = i; }
    }
    if (far > eps) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const ringArea = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/** Anneau fermé : coupé en deux pour que la simplification ne l'écrase pas. */
const simplifyRing = (ring, eps) => {
  const r = ring.slice(0, -1), h = r.length >> 1;
  return [...simplify(r.slice(0, h + 1), eps).slice(0, -1), ...simplify([...r.slice(h), r[0]], eps).slice(0, -1)];
};

// ───────────── Logo EPITECH
{
  const png = PNG.sync.read(fs.readFileSync('source-assets/epitech_logo.png'));
  const { width: W, height: H, data } = png, pad = 4, GW = W + pad * 2;
  const g = new Float32Array(GW * (H + pad * 2));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[(y + pad) * GW + x + pad] = data[(y * W + x) * 4 + 3] / 255;
  const [c] = contours().size([GW, H + pad * 2]).thresholds([0.5])(Array.from(g));
  const shapes = c.coordinates.filter((p) => Math.abs(ringArea(p[0])) > 60).map((poly) => {
    const rings = poly.filter((r) => Math.abs(ringArea(r)) > 20)
      .map((r) => simplifyRing(r, W / 2600).map(([x, y]) => [Math.round((x - pad) * 10) / 10, Math.round((y - pad) * 10) / 10]));
    const xs = rings[0].map((p) => p[0]);
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, outer: rings[0].flat(), holes: rings.slice(1).map((r) => r.flat()) };
  }).sort((a, b) => a.x - b.x);
  console.log('lettres', W, H, shapes.map((s) => `${Math.round(s.x)}:${s.outer.length / 2}`).join(' '));
  out('letters', { width: W, height: H, shapes });
}

// ───────────── Strates de Tahiti
{
  const { n, m, max, heights } = JSON.parse(fs.readFileSync('src/experience/data/tahiti.json', 'utf8'));
  const levels = [5, 90, 190, 300, 420, 550, 690, 840, 1000, 1170, 1350, 1540];
  const strata = contours().size([n, m]).thresholds(levels)(heights.map((v) => v * 10)).map((c) => ({
    z: c.value,
    polys: c.coordinates.filter((p) => Math.abs(ringArea(p[0])) > 5)
      .map((p) => p.filter((r, i) => !i || Math.abs(ringArea(r)) > 4).map((r) => simplifyRing(r, 0.16).flatMap(([x, y]) => [Math.round((x - 0.5) * 20), Math.round((y - 0.5) * 20)]))),
  }));
  console.log('strates', strata.map((s) => s.polys.reduce((a, p) => a + p.reduce((b, r) => b + r.length / 2, 0), 0)).join(' '));
  out('strata', { n, m, max, strata });
}

// ───────────── Paris
{
  const ways = JSON.parse(fs.readFileSync('source-assets/paris-osm.json', 'utf8'));
  const LON = 2.349, LAT = 48.8535, KX = Math.cos((LAT * Math.PI) / 180) * 111320, KY = 110540; // Notre-Dame au centre
  const xy = (g) => { const p = []; for (let i = 0; i < g.length; i += 2) p.push([(g[i] / 1e5 - LON) * KX, -(g[i + 1] / 1e5 - LAT) * KY]); return p; };
  const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const key = (p) => `${Math.round(p[0] / 4)},${Math.round(p[1] / 4)}`;
  /** Met bout à bout les tronçons d'un même type pour obtenir de longues lignes continues. */
  const join = (list) => {
    const ends = new Map(), add = (k, i) => ends.set(k, [...(ends.get(k) ?? []), i]);
    list.forEach((l, i) => { add(key(l[0]), i); add(key(l.at(-1)), i); });
    const used = new Set(), res = [];
    for (const [, i] of list.map((l, k) => [l.length, k]).sort((a, b) => b[0] - a[0])) {
      if (used.has(i)) continue;
      used.add(i);
      let line = list[i].slice();
      for (let side = 0; side < 2; side++) {
        for (let guard = 0; guard < 400; guard++) {
          const tail = line.at(-1), a = dir(line.at(-2) ?? tail, tail);
          let best = null;
          for (const j of ends.get(key(tail)) ?? []) {
            if (used.has(j)) continue;
            const c = key(list[j][0]) === key(tail) ? list[j] : list[j].slice().reverse(), b = dir(c[0], c[1]);
            const t = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
            if (t < 0.9 && (!best || t < best.t)) best = { t, j, c };
          }
          if (!best) break;
          used.add(best.j);
          line = line.concat(best.c.slice(1));
        }
        line.reverse();
      }
      res.push(line);
    }
    return res;
  };
  const R = 6900, res = [];
  for (const [kind, eps, min] of [['s', 22, 900], ['m', 26, 700], ['t', 24, 600], ['p', 24, 420]]) {
    for (const line of join(ways.filter((w) => w.k === kind).map((w) => xy(w.g)).filter((l) => l.length > 1))) {
      let part = [];
      const flush = () => {
        const len = part.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - part[i - 1][0], p[1] - part[i - 1][1]) : 0), 0);
        if (part.length > 1 && len > min) res.push({ k: kind, len, pts: simplify(part, eps).flatMap(([x, y]) => [Math.round(x), Math.round(y)]) });
        part = [];
      };
      for (const p of line) { if (Math.hypot(p[0], p[1]) < R) part.push(p); else flush(); }
      flush();
    }
  }
  // Les chaussées séparées doublent les axes : on écarte une ligne qui en suit une autre de trop près
  const cell = (x, y) => `${Math.round(x / 70)},${Math.round(y / 70)}`, seen = new Set(), kept = [];
  for (const l of res.sort((a, b) => (a.k === 's' ? 0 : 1) - (b.k === 's' ? 0 : 1) || b.len - a.len)) {
    const dense = [];
    for (let i = 2; i < l.pts.length; i += 2) {
      const dx = l.pts[i] - l.pts[i - 2], dy = l.pts[i + 1] - l.pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 60));
      for (let k = 0; k <= n; k++) dense.push([l.pts[i - 2] + (dx * k) / n, l.pts[i - 1] + (dy * k) / n]);
    }
    const near = ([x, y]) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (seen.has(cell(x + a * 70, y + b * 70))) return true; return false; };
    if (l.k !== 's' && dense.filter(near).length / dense.length > 0.6) continue;
    dense.forEach(([x, y]) => seen.add(cell(x, y)));
    kept.push({ k: l.k, pts: l.pts });
  }
  const campus = xy([236290, 4881580])[0].map(Math.round); // EPITECH Paris, Le Kremlin-Bicêtre
  console.log('axes', res.length, '->', kept.length, 'points', kept.reduce((s, l) => s + l.pts.length / 2, 0), 'campus', campus);
  out('paris', { radius: R, campus, lines: kept });
}
