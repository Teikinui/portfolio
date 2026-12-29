/** EPITECH : l'enseigne, le hall qui la reçoit, puis la médaille. */
import letters from '../data/letters.json';
import { MAT, PAT, Sculpt, type Surface } from '../kit/sculpt';

const TAU = Math.PI * 2;
const pairs = (r: number[], cx: number, cy: number, u: number) => { const o: number[][] = []; for (let i = 0; i < r.length; i += 2) o.push([(r[i] - cx) * u, (cy - r[i + 1]) * u]); return o; };

/**
 * Le logo, fabriqué comme une enseigne : un halo, un corps en lames (la matière instanciée),
 * une face polie. Chaque lettre a sa place et son moment.
 */
export function logotype(sc: Sculpt, width: number, o: { depth?: number; halo?: boolean; from?: number } = {}) {
  const u = width / letters.width, cx = letters.width / 2, cy = letters.height / 2, d = o.depth ?? 0.62, n = letters.shapes.length;
  const face: Surface = { c: [0.86, 0.87, 0.89], metal: 0.92, rough: 0.34, pat: PAT.brushX }, side: Surface = { c: [0.1, 0.105, 0.12], metal: 1, rough: 0.3, pat: PAT.plain };
  letters.shapes.forEach((sh, i) => {
    const outer = pairs(sh.outer, cx, cy, u), holes = sh.holes.map((h) => pairs(h, cx, cy, u)), t = i / (n - 1), brace = i === 0 || i === n - 1;
    if (o.halo !== false) sc.piece({ delay: 0.05 + t * 0.35, from: [0, 0, -5], grow: 0.9 }, () => sc.extrude(outer, holes, 0.12, { c: [0, 0.1, 0.6], metal: 0, rough: 0.4, emit: 0.5, hue: 1 }, { bevel: 0.01, z: -1.28, grow: width * 0.0042 }));
    sc.piece({ delay: 0.3 + t * 0.45, from: [0, 0, o.from ?? 9], turn: [0, brace ? (i ? -1.4 : 1.4) : 0.9, 0] }, () => sc.extrude(outer, holes, d, (v) => (v.z > 0.8 ? face : side), { bevel: width * 0.0016, z: 0.62 }));
  });
}

/** Le hall : portiques noirs, fentes de lumière, plafond suspendu. */
export function hall(sc: Sculpt) {
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const a = 0.28 + i * 0.155, R = 41, x = Math.sin(a) * R * s, z = 17 - Math.cos(a) * R, h = 24 - i * 0.7;
    sc.piece({ delay: i * 0.08, from: [0, -h - 2, 0] }, () => sc.at([x, 0, z], [0, -a * s, 0], () => {
      sc.box(0, h / 2, 0, 1.5, h, 3.6, MAT.anodized, { bevel: 0.08 });
      sc.box(-s * 0.78, h / 2, 1.2, 0.05, h - 1, 0.07, i % 3 === 1 ? MAT.ice : MAT.signal, { bevel: 0 });
      sc.box(-s * 0.8, h / 2, -0.7, 0.12, h, 0.4, MAT.titanium, { bevel: 0.04 });
    }));
  }
  // Marche de l'enseigne
  sc.piece({ delay: 0, from: [0, -2.4, 0] }, () => {
    sc.box(0, 0.35, -0.4, 52, 0.7, 6.4, MAT.anodized, { bevel: 0.1 }); sc.box(0, 0.9, -0.6, 49, 0.44, 4.6, MAT.graphite, { bevel: 0.08 });
    sc.box(0, 0.62, 2.84, 51, 0.05, 0.05, MAT.ice, { bevel: 0 });
  });
  for (let i = 0; i < 5; i++) sc.piece({ delay: 0.3 + i * 0.08, from: [0, 9, 0] }, () => { const z = 10 - i * 7; for (const x of [-9.6, 9.6]) sc.box(x, 19, z, 13, 0.14, 0.5, MAT.anodized, { bevel: 0.03 }); sc.box(0, 19, z, 5, 0.1, 0.34, MAT.ice, { bevel: 0.02 }); });
}

/** Le prix : une médaille d'acier gravée. Les lauriers sont l'ancienne accolade du logo. */
export function medal(sc: Sculpt, fine = true) {
  const steel: Surface = { c: [0.62, 0.635, 0.66], metal: 1, rough: 0.27, pat: PAT.print }, seg = fine ? 96 : 56, X = Math.PI / 2;
  sc.piece({ delay: 0, from: [0, 0, -7], turn: [0, 5.4, 0], pivot: [0, 0, 0] }, () => {
    sc.cyl(0, 0, 0, 4.4, 0.5, MAT.titanium, { seg, bevel: 0.09, rot: [X, 0, 0] });
    sc.ring(0, 0, 0.2, 4.16, 4.5, 0.44, MAT.steel, { seg, bevel: 0.1, rot: [X, 0, 0] });
    sc.disc(0, 0, 0.262, 4.16, steel, seg);
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; sc.box(Math.cos(a) * 4.44, Math.sin(a) * 4.44, 0, 0.1, 0.14, 0.44, MAT.aluZ, { bevel: 0.02, rot: [0, 0, a] }); }
  });
}
/** L'estrade ronde, trois marches et une ligne de lumière. */
export function podium(sc: Sculpt) {
  for (const [i, r, h, y] of [[0, 9.6, 0.5, 0.25], [1, 7.6, 0.5, 0.75], [2, 5.4, 0.6, 1.3]] as const) sc.piece({ delay: 0.1 + i * 0.16, from: [0, -2.2, 0] }, () => {
    sc.cyl(0, y, 0, r, h, i === 2 ? MAT.graphite : MAT.anodized, { seg: 80, bevel: 0.07 }); sc.ring(0, y - h / 2 + 0.05, 0, r - 0.02, r + 0.05, 0.05, i === 1 ? MAT.signal : MAT.ice, { seg: 80, bevel: 0 });
  });
  sc.piece({ delay: 0.6, from: [0, -3, 0] }, () => { sc.cyl(0, 2.6, -0.2, 0.36, 2.2, MAT.titanium, { seg: 24, bevel: 0.05 }); sc.ring(0, 3.55, -0.2, 0.3, 0.62, 0.34, MAT.steel, { seg: 28 }); });
}
