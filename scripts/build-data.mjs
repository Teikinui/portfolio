// Prépare les données géométriques de la scène à partir des sources réelles :
//  - logo officiel EPITECH  -> lames horizontales (row runs)
//  - chiffre clé du contenu -> nuage de 3 000 cellules
//  - relief de Tahiti (Terrain Tiles, zoom 11) -> grille d'altitude + courbes de niveau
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
  const max = Math.max(...grid);
  console.log('altitude max (brute)', Math.max(...Array.from({length:W*H/64},(_,i)=>elev[i*64+((i*7)%64)])).toFixed(0)); console.log('altitude max (lissée)', max.toFixed(0), 'm', N, M);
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
        pts.push(Math.round((ring[s][0] + (ring[s + 1][0] - ring[s][0]) * u - 0.5) * 20), Math.round((ring[s][1] + (ring[s + 1][1] - ring[s][1]) * u - 0.5) * 20)); // 1/20 de cellule
      }
      lines.push({ z: c.value, len, pts });
    }
  }
  lines.sort((a, b) => b.len - a.len);
  const kept = lines.slice(0, 72);
  console.log('courbes', lines.length, '->', kept.length);
  // 2 m de précision suffisent pour le maillage
  out('tahiti', { n: N, m: M, max: Math.round(max), points: POINTS, heights: Array.from(grid, (v) => Math.round(v / 10)), lines: kept.map(({ z, pts }) => ({ z, pts })) });
}
