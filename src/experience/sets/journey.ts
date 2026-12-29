/** Certifications, puis le parcours : l'île en strates, les composants du circuit, la carte de Paris. */
import strata from '../data/strata.json';
import paris from '../data/paris.json';
import { GLASS } from '../kit/hardware';
import { MAT, PAT, Sculpt, type Surface } from '../kit/sculpt';
import { PLAQUE, PLAQUES } from '../plan';
import { W, type V3 } from '../world';
import { ISLAND_SCALE, stratumY } from '../island';
import { logotype } from './school';

const TAU = Math.PI * 2, X = Math.PI / 2;

/** Cinq plaques émaillées : le nom et le visuel officiel font partie de la pièce, pas d'une image superposée. */
export function plaques(sc: Sculpt, gl: Sculpt) {
  const enamel: Surface = { c: [1, 1, 1], metal: 0, rough: 0.5, pat: PAT.enamel }, n = PLAQUES.length;
  PLAQUES.forEach((p, i) => {
    const x = p[0] - W.wall[0], y = p[1] - W.wall[1], { w, h } = PLAQUE, o = { delay: i * 0.14, from: [0, 0, 12] as V3, turn: [0, 1.1, 0] as V3 };
    sc.piece(o, () => {
      sc.at([x, y, 0], [X, 0, 0], () => sc.plate(0, 0, 0, w, h, 0.34, 0.34, MAT.anodized, { bevel: 0.07 }));
      // Dans l'atlas, chaque plaque occupe une colonne
      const a = [i / n, 1, (i + 1) / n, 0];
      sc.box(x, y, 0.18, w - 0.5, h - 0.5, 0.06, enamel, { bevel: 0.02, uv: a as [number, number, number, number] });
      for (const s of [-1, 1]) for (const t of [-1, 1]) sc.screw(x + s * (w / 2 - 0.2), y + t * (h / 2 - 0.2), 0.2, 0.07, [X, 0, 0]);
      for (const s of [-1, 1]) sc.cyl(x + s * 2, y + h / 2 + 5, -0.1, 0.045, 10, MAT.steel, { seg: 8, bevel: 0 });
    });
    // Un liseré derrière la plaque éclaire le mur, jamais la gravure
    sc.piece({ ...o, delay: i * 0.14 + 0.1 }, () => { for (const s of [-1, 1]) { sc.box(x + s * (w / 2 - 0.25), y, -0.42, 0.07, h - 0.7, 0.07, MAT.signal, { bevel: 0 }); sc.box(x, y + s * (h / 2 - 0.25), -0.42, w - 0.7, 0.07, 0.07, MAT.signal, { bevel: 0 }); } });
    gl.piece({ ...o, delay: i * 0.14 + 0.12 }, () => gl.box(x, y, 0.62, w - 0.3, h - 0.3, 0.05, GLASS.thin, { bevel: 0.01 }));
  });
}

/** Tahiti en strates usinées : douze plateaux, empilés à l'altitude réelle de leur courbe de niveau. */
export function island(sc: Sculpt) {
  const { n, m } = strata;
  strata.strata.forEach((s, k) => {
    if (!s.polys.length) return;
    const t = k / (strata.strata.length - 1), y = stratumY(k), T = stratumY(k + 1) - y, tone = 0.05 + t * 0.34;
    const top: Surface = { c: [tone * 0.96, tone, tone * 1.06], metal: 0.9, rough: 0.42 - t * 0.12, pat: PAT.grain }, side: Surface = { c: [0.5, 0.52, 0.55], metal: 1, rough: 0.3, pat: PAT.plain };
    // Le relief monte strate par strate ; il s'aplatit ensuite dans l'autre sens et devient circuit
    sc.piece({ delay: t * 0.8, from: [0, -y - 1.6, 0], open: [0, -y - 0.5 + k * 0.012, 0], openDelay: 1 - t }, () => sc.at([0, y + T / 2, 0], [-X, 0, 0], () => {
      for (const poly of s.polys as number[][][]) {
        const ring = (r: number[]) => { const o: number[][] = []; for (let i = 0; i < r.length; i += 2) o.push([(r[i] / 20 - n / 2) * ISLAND_SCALE, -(r[i + 1] / 20 - m / 2) * ISLAND_SCALE]); return o; };
        sc.extrude(ring(poly[0]), poly.slice(1).map(ring), T, (v) => (v.z > 0.8 ? top : side), { bevel: 0.05 });
      }
    }));
  });
}

/** Trois expériences, trois composants différents. Repère local : la carte, z = 0 dans l'axe. */
export function components(sc: Sculpt, gl: Sculpt, fine: boolean) {
  const [e, c, g] = W.stations.map((s) => s - W.board.x0);
  // EDT : l'énergie. Un transformateur torique et ses bornes
  sc.piece({ delay: 0, from: [0, 9, 0] }, () => { sc.plate(e, 0.2, 0, 11, 10.6, 0.4, 0.7, MAT.anodized, { bevel: 0.07 }); for (const s of [-1, 1]) for (const t of [-1, 1]) sc.screw(e + s * 5, 0.42, t * 4.8, 0.2); sc.cyl(e, 1.4, 0, 1.3, 2.4, MAT.titanium, { seg: 40, bevel: 0.1 }); sc.cyl(e, 2.7, 0, 0.7, 0.3, MAT.steel, { seg: 6 }); });
  sc.piece({ delay: 0.12, from: [0, 11, 0], turn: [0, 1.6, 0] }, () => {
    sc.ring(e, 1.6, 0, 1.9, 3.7, 1.9, MAT.black, { seg: fine ? 64 : 40, bevel: 0.4 }); const n = fine ? 64 : 34;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; if (Math.abs(Math.sin(a * 1.5)) < 0.12) continue; sc.at([e + Math.cos(a) * 2.8, 1.6, Math.sin(a) * 2.8], [0, -a, 0], () => { const hot = MAT.gold; for (const s of [-1, 1]) { sc.box(s * 1.02, 0, 0, 0.15, 2.3, 0.19, hot, { bevel: 0.03 }); sc.box(0, s * 1.1, 0, 2.1, 0.15, 0.19, hot, { bevel: 0.03 }); } }); }
  });
  sc.piece({ delay: 0.2, from: [0, 6, 0] }, () => { for (let i = 0; i < 6; i++) { const z = -3.6 + i * 1.44; for (const s of [-1, 1]) { sc.box(e + s * 4.7, 0.85, z, 0.9, 0.9, 1.1, i % 2 ? MAT.graphite : MAT.black, { bevel: 0.07 }); sc.screw(e + s * 4.7, 1.34, z, 0.22); } } });
  // CSC : un commutateur, un NAS, des connecteurs branchés un par un
  sc.piece({ delay: 0.36, from: [0, 9, 0] }, () => { sc.plate(c, 0.2, 0, 11.4, 10, 0.4, 0.7, MAT.anodized, { bevel: 0.07 }); sc.box(c, 1.3, -1.6, 9.6, 1.8, 4.6, MAT.graphite, { bevel: 0.12 }); sc.box(c, 1.3, 0.74, 9.2, 1.4, 0.08, MAT.black, { bevel: 0.02 }); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { sc.box(c - 4 + i * 0.72, 1.3 + s * 0.36, 0.8, 0.56, 0.5, 0.04, MAT.steel, { bevel: 0.01 }); sc.box(c - 4 + i * 0.72, 1.3 + s * 0.36, 0.83, 0.4, 0.34, 0.03, MAT.black, { bevel: 0 }); } });
  for (let i = 0; i < 6; i++) sc.piece({ delay: 0.44 + i * 0.03, from: [0, 0.4, 6] }, () => { const x = c - 4 + i * 1.44; sc.box(x, 0.94, 1.3, 0.42, 0.38, 1, i % 2 ? MAT.cableBlue : MAT.iceSoft, { bevel: 0.05 }); sc.tube([[x, 0.94, 1.8], [x, 0.9, 2.8], [x + 0.3, 0.55, 4], [x + 0.6, 0.5, 5.6]], 0.13, i % 2 ? MAT.cableBlue : MAT.cable, { seg: 16, sides: 8 }); });
  sc.piece({ delay: 0.52, from: [0, 8, 0] }, () => { for (const s of [-1, 1]) { sc.box(c + s * 2.6, 3.1, -1.8, 3.2, 1.8, 3.4, s < 0 ? MAT.aluX : MAT.black, { bevel: 0.14 }); for (let i = 0; i < 4; i++) sc.box(c + s * 2.6 - 1.1 + i * 0.72, 3.1, -0.06, 0.6, 1.4, 0.08, MAT.graphite, { bevel: 0.03 }); } });
  // Gouvernement : un processeur de sécurité, blindé, dont le capot porte la lumière
  sc.piece({ delay: 0.66, from: [0, 10, 0] }, () => { sc.plate(g, 0.2, 0, 17, 15.6, 0.4, 0.9, MAT.anodized, { bevel: 0.08 }); sc.box(g, 0.7, 0, 13.4, 0.6, 13.4, MAT.board, { bevel: 0.05 }); for (let i = 0; i < 22; i++) for (const s of [-1, 1]) { const t = -5.9 + i * 0.562; sc.box(g + s * 6.9, 0.55, t, 0.7, 0.18, 0.26, MAT.gold, { bevel: 0.02 }); sc.box(g + t, 0.55, s * 6.9, 0.26, 0.18, 0.7, MAT.gold, { bevel: 0.02 }); } });
  sc.piece({ delay: 0.76, from: [0, 11, 0] }, () => {
    sc.box(g, 1.5, 0, 10.4, 1.2, 10.4, MAT.nickel, { bevel: 0.16 }); sc.box(g, 2.4, 0, 8.6, 0.8, 8.6, MAT.titanium, { bevel: 0.22 });
    // Le blason : un bouclier usiné, ouvert sur la lumière
    const shield: number[][] = []; for (let i = 0; i <= 20; i++) { const t = i / 20, y = 2.5 - t * 5.4; const hw = t < 0.35 ? 2.3 : 2.3 * Math.sqrt(Math.max(0, 1 - ((t - 0.35) / 0.65) ** 2)); shield.push([hw, y]); }
    const full = [...shield, ...shield.slice().reverse().map(([x, y]) => [-x, y])].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-3);
    const inner = full.map(([x, y]) => [x * 0.72, y * 0.72]);
    sc.at([g, 2.95, 0], [-X, 0, 0], () => { sc.extrude(full, [inner.slice().reverse()], 0.34, MAT.aluY, { bevel: 0.05 }); sc.extrude(inner.map(([x, y]) => [x * 0.86, y * 0.86]), [], 0.12, MAT.signal, { bevel: 0.01 }); });
    for (const s of [-1, 1]) for (const t of [-1, 1]) sc.screw(g + s * 4.7, 2.14, t * 4.7, 0.26);
  });
  gl.piece({ delay: 0.9, from: [0, 8, 0] }, () => gl.box(g, 3.5, 0, 9.4, 0.12, 9.4, GLASS.thin, { bevel: 0.03 }));
}

/** Paris : un plateau gravé, le bâti en relief léger, le campus sous les lettres de l'école. */
export function city(sc: Sculpt, gl: Sculpt) {
  const s = W.mapScale, R = paris.radius * s, [cx, cy] = [paris.campus[0] * s, paris.campus[1] * s];
  sc.piece({ delay: 0, from: [0, -4, 0] }, () => { sc.cyl(0, -0.3, 0, R + 1.6, 0.6, MAT.anodized, { seg: 120, bevel: 0.1 }); sc.ring(0, 0.05, 0, R + 1, R + 1.3, 0.14, MAT.aluX, { seg: 120, bevel: 0.03 }); sc.ring(0, 0.03, 0, R + 0.7, R + 0.78, 0.05, MAT.signal, { seg: 120, bevel: 0 }); });
  sc.piece({ delay: 0.5, from: [0, -9, 0] }, () => { sc.cyl(cx, 0.4, cy, 4.6, 0.8, MAT.graphite, { seg: 56, bevel: 0.1 }); sc.ring(cx, 0.84, cy, 4.1, 4.2, 0.06, MAT.ice, { seg: 56, bevel: 0 }); });
  // Le logo est posé debout, incliné vers l'objectif : il se lit depuis tout le mouvement de caméra
  sc.at([cx, 4.6, cy], [0, -0.3, 0], () => sc.at([0, 0, 0], [-0.62, 0, 0], () => logotype(sc, 14, { depth: 0.4, from: 7, halo: false })));
  gl.piece({ delay: 0.6, grow: 0.4 }, () => gl.cyl(cx, 1.4, cy, 4.1, 1.1, GLASS.thin, { seg: 48, bevel: 0 }));
}
/** Le bâti : une trame de volumes bas, plus dense au centre, absente sur la Seine. */
export function blocksOfParis(): Float32Array {
  const s = W.mapScale, out: number[] = [], [cx, cy] = [paris.campus[0], paris.campus[1]];
  const lines = paris.lines.filter((l) => l.k === 's' || l.k === 'm');
  const near = (x: number, y: number, d: number) => lines.some((l) => { for (let i = 0; i + 3 < l.pts.length; i += 2) { const [ax, ay, bx, by] = [l.pts[i], l.pts[i + 1], l.pts[i + 2], l.pts[i + 3]], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); if (Math.hypot(x - ax - vx * t, y - ay - vy * t) < d) return true; } return false; });
  const g = 300; let k = 0;
  for (let x = -6600; x <= 6600; x += g) for (let y = -6600; y <= 6600; y += g) {
    k++; const d = Math.hypot(x, y), r = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, r2 = (r * 97.31) % 1;
    if (d > 6500 || Math.hypot(x - cx, y - cy) < 1200 || near(x, y, 190) || r < 0.12 + (d / 6500) * 0.34) continue;
    const a = Math.atan2(y, x), h = 0.16 + (1 - d / 7000) * 0.7 * (0.35 + r2);
    out.push(x * s, h / 2, y * s, -a, g * s * (0.5 + r * 0.32), h, g * s * (0.5 + r2 * 0.32));
  }
  return new Float32Array(out);
}
