// Prépare les données géométriques de la scène à partir des sources réelles :
//  - logo officiel EPITECH  -> lames horizontales et lettres usinées
//  - chiffre clé du contenu -> nuage de 3 000 cellules
//  - relief de Tahiti (Terrain Tiles, zoom 11) -> pistes de la carte mère et strates de l'île
//  - Paris (OpenStreetMap) -> Seine et grands axes
// Usage : npm run data
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { contours } from 'd3-contour';
import { chromium } from 'playwright';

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
  const { width: W, height: H, data } = png;
  const ROWS = 47;
  const rowH = H / ROWS;
  const runs = [];
  for (let r = 0; r < ROWS; r++) {
    const y = Math.min(H - 1, Math.floor((r + 0.5) * rowH));
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const on = x < W && data[(y * W + x) * 4 + 3] > 127;
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        if (x - start > 5) runs.push([r, start, x]);
        start = -1;
      }
    }
  }
  out('epitech', { width: W, height: H, rows: ROWS, runs });

  const pad = 4, GW = W + pad * 2;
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

// ───────────── Chiffre clé
{
  const { users, usersCount } = JSON.parse(fs.readFileSync('src/content/headline.json', 'utf8'));
  const font = fs.readFileSync('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2').toString('base64');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const cells = await page.evaluate(async ({ users, usersCount, font }) => {
    const f = new FontFace('G', `url(data:font/woff2;base64,${font})`, { weight: '100 900' });
    document.fonts.add(await f.load());
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    let best = null;
    for (let size = 40; size < 160; size += 0.5) {
      g.font = `800 ${size}px G`;
      g.letterSpacing = `${-size * 0.035}px`;
      const w = Math.ceil(g.measureText(users).width) + 8, h = Math.ceil(size);
      c.width = w; c.height = h;
      g.font = `800 ${size}px G`; g.letterSpacing = `${-size * 0.035}px`;
      g.textBaseline = 'alphabetic';
      g.fillText(users, 4, h * 0.86);
      const d = g.getImageData(0, 0, w, h).data;
      const pts = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) pts.push([x, y]);
      if (pts.length >= usersCount) { best = { w, h, pts }; break; }
    }
    return best;
  }, { users, usersCount, font });
  await browser.close();
  // Retire l'excédent de façon régulière : il reste exactement `usersCount` cellules.
  const extra = cells.pts.length - usersCount;
  const skip = new Set(Array.from({ length: extra }, (_, i) => Math.floor(((i + 0.5) * cells.pts.length) / extra)));
  const pts = cells.pts.filter((_, i) => !skip.has(i));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  out('users', { w: x1 - x0 + 1, h: y1 - y0 + 1, cells: pts.flatMap(([x, y]) => [x - x0, y1 - y]) });
  console.log('cellules', pts.length);
}

// ───────────── Relief de Tahiti
{
  const X0 = 172, X1 = 175, Y0 = 1125, Y1 = 1127, T = 256, Z = 11;
  const W = (X1 - X0 + 1) * T, H = (Y1 - Y0 + 1) * T;
  const elev = new Float32Array(W * H);
  for (let tx = X0; tx <= X1; tx++) for (let ty = Y0; ty <= Y1; ty++) {
    const png = PNG.sync.read(fs.readFileSync(`source-assets/dem/t_${tx}_${ty}.png`));
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const i = (y * T + x) * 4;
      elev[((ty - Y0) * T + y) * W + (tx - X0) * T + x] = Math.max(0, png.data[i] * 256 + png.data[i + 1] + png.data[i + 2] / 256 - 32768);
    }
  }
  const px = (lon) => (((lon + 180) / 360) * 2 ** Z - X0) * T;
  const py = (lat) => { const r = (lat * Math.PI) / 180; return (((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** Z - Y0) * T; };
  const bx0 = px(-149.65), bx1 = px(-149.10), by0 = py(-17.46), by1 = py(-17.9);
  const N = 176, M = Math.round((N * (by1 - by0)) / (bx1 - bx0));
  const grid = new Float32Array(N * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const cx = bx0 + ((bx1 - bx0) * i) / (N - 1), cy = by0 + ((by1 - by0) * j) / (M - 1);
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = Math.round(cx + dx), y = Math.round(cy + dy);
      if (x >= 0 && y >= 0 && x < W && y < H) { s += elev[y * W + x]; n++; }
    }
    grid[j * N + i] = n ? s / n : 0;
  }
  // Les pistes suivent les courbes de niveau, arrondies au 1/20 de cellule puis calées sur le circuit.
  const step = 14, scale = 1500 / N;
  const snap = (v) => Math.round((Math.round((v - 0.5) * 20) / 20) * scale / step);
  const levels = [6, 60, 130, 210, 300, 390, 480, 580, 680, 780, 880, 990, 1100, 1220, 1340, 1470, 1600];
  const POINTS = 208;
  const lines = [];
  for (const c of contours().size([N, M]).thresholds(levels)(Array.from(grid))) {
    for (const poly of c.coordinates) for (const ring of poly) {
      let len = 0; const cum = [0];
      for (let i = 1; i < ring.length; i++) { len += Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]); cum.push(len); }
      if (len < 15) continue;
      const pts = [];
      for (let k = 0, s = 0; k < POINTS; k++) {
        const d = (len * k) / (POINTS - 1);
        while (s < cum.length - 2 && cum[s + 1] < d) s++;
        const u = (d - cum[s]) / Math.max(1e-6, cum[s + 1] - cum[s]);
        const x = snap(ring[s][0] + (ring[s + 1][0] - ring[s][0]) * u);
        const y = snap(ring[s][1] + (ring[s + 1][1] - ring[s][1]) * u);
        if (x !== pts.at(-2) || y !== pts.at(-1)) pts.push(x, y);
      }
      lines.push({ len, pts });
    }
  }
  lines.sort((a, b) => b.len - a.len);
  const kept = lines.slice(0, 72);
  console.log('courbes', lines.length, '->', kept.length);
  out('tahiti', { step, lines: kept.map((l) => l.pts) });

  // Les strates utilisent la même grille, arrondie à la dizaine de mètres.
  const heights = Array.from(grid, (v) => Math.round(v / 10) * 10);
  const strataLevels = [5, 90, 190, 300, 420, 550, 690, 840, 1000, 1170, 1350, 1540];
  const strata = contours().size([N, M]).thresholds(strataLevels)(heights).map((c) => ({
    z: c.value,
    polys: c.coordinates.filter((p) => Math.abs(ringArea(p[0])) > 5)
      .map((p) => p.filter((r, i) => !i || Math.abs(ringArea(r)) > 4).map((r) => simplifyRing(r, 0.16).flatMap(([x, y]) => [Math.round((x - 0.5) * 20), Math.round((y - 0.5) * 20)]))),
  }));
  console.log('strates', strata.map((s) => s.polys.reduce((a, p) => a + p.reduce((b, r) => b + r.length / 2, 0), 0)).join(' '));
  out('strata', { n: N, m: M, max: Math.round(Math.max(...grid)), strata });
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
