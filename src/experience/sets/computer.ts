/** Le vocabulaire informatique réel : carte mère, serveur, baie. Unités locales, Y vers le haut. */
import { GLASS } from '../kit/hardware';
import { MAT, PAT, Sculpt, type Surface } from '../kit/sculpt';
import { rng } from '../swarm/random';
import type { V3 } from '../world';

export const BOARD = { w: 17, d: 12 };
export const CPU: V3 = [-1.7, 0, 0.7];
export const DIMM_X = [3.0, 3.72, 4.44, 5.16];
export const SFP: V3[] = [-6.4, -4.9, -3.4, -1.9].map((x) => [x, 0.45, -5.5]);
/** Radiateurs d'alimentation : les ailettes sont faites de la matière instanciée. */
export const SINKS = [{ x: -5.6, z: 0.7, w: 1.5, d: 5 }, { x: -1.7, z: -3.1, w: 5, d: 1.5 }];

const LID: Surface = { c: [0.56, 0.575, 0.6], metal: 1, rough: 0.27, pat: PAT.print };
const uvAt = (x: number, z: number, w: number, d: number): [number, number, number, number] => [(x - w / 2) / BOARD.w + 0.5, (z - d / 2) / BOARD.d + 0.5, (x + w / 2) / BOARD.w + 0.5, (z + d / 2) / BOARD.d + 0.5];

/** Carte mère complète. `layered` ajoute le châssis et le capot de verre de la vue éclatée. */
export function motherboard(sc: Sculpt, gl: Sculpt | null, fine: boolean, layered: boolean) {
  const r = rng(77);
  if (layered) {
    sc.piece({ delay: 0, from: [0, -7, 0], open: [0, -2.6, 0] }, () => {
      sc.plate(0, -1.25, 0, 18.8, 13.8, 0.26, 0.55, MAT.anodized, { bevel: 0.05, windows: Array.from({ length: 6 }, (_, i) => [-6.6 + i * 2.65, 4.6, 1.7, 0.5, 0.22]) });
      for (const s of [-1, 1]) {
        sc.box(0, -0.72, s * 6.72, 18, 0.9, 0.16, MAT.aluX, { bevel: 0.05 });
        sc.box(s * 9.22, -0.72, 0, 0.16, 0.9, 12.9, MAT.aluZ, { bevel: 0.05 });
        for (const t of [-1, 1]) { sc.cyl(s * 9.05, -0.72, t * 6.55, 0.34, 1.02, MAT.aluY, { seg: 18, bevel: 0.06 }); sc.screw(s * 9.05, -0.19, t * 6.55, 0.15); }
      }
      for (let i = 0; i < 26; i++) sc.box(-7.6 + i * 0.6, -0.72, 6.83, 0.34, 0.5, 0.05, MAT.black, { bevel: 0 });
    });
    sc.piece({ delay: 0.1, from: [0, -5, 0], open: [0, -1.4, 0] }, () => { for (const x of [-7.8, 0, 7.8]) for (const z of [-5.3, 5.3]) sc.cyl(x, -0.62, z, 0.2, 1, MAT.gold, { seg: 6, bevel: 0.02 }); });
  }
  sc.piece({ delay: 0.12, from: [0, -3.4, 0] }, () => {
    sc.box(0, -0.08, 0, BOARD.w, 0.16, BOARD.d, MAT.print, { bevel: 0.03, uv: [0, 0, 1, 1] });
    if (layered) for (const x of [-7.8, 7.8]) for (const z of [-5.3, 5.3]) { sc.cyl(x, 0.02, z, 0.3, 0.04, MAT.gold, { seg: 18, bevel: 0 }); sc.screw(x, 0.08, z, 0.16); }
  });
  // Support et processeur
  const [cx, , cz] = CPU;
  sc.piece({ delay: 0.24, from: [0, 3, 0] }, () => {
    for (const s of [-1, 1]) { sc.box(cx + s * 2.02, 0.13, cz, 0.36, 0.26, 4.4, MAT.black, { bevel: 0.05 }); sc.box(cx, 0.13, cz + s * 2.02, 3.7, 0.26, 0.36, MAT.black, { bevel: 0.05 }); }
    sc.box(cx, 0.03, cz, 3.7, 0.05, 3.7, MAT.gold, { bevel: 0 });
    sc.tube([[cx + 2.45, 0.2, cz + 2], [cx + 2.45, 0.24, cz - 1.6], [cx + 2.45, 0.2, cz - 2.2], [cx + 1.8, 0.2, cz - 2.35]], 0.045, MAT.steel, { seg: 16, sides: 6 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) sc.screw(cx + a * 2.45, 0.12, cz + b * 2.45, 0.15);
  });
  sc.piece({ delay: 0.46, from: [0, 5, 0], open: [0, 1.5, 0] }, () => {
    sc.box(cx, 0.16, cz, 3.5, 0.1, 3.5, MAT.board, { bevel: 0.02 });
    for (let i = 0; i < 26; i++) { const a = i % 4, t = -1.5 + ((i * 0.382) % 1) * 3; sc.box(cx + (a < 2 ? (a ? 1.6 : -1.6) : t), 0.23, cz + (a < 2 ? t : a === 2 ? 1.6 : -1.6), 0.13, 0.06, 0.08, MAT.gold, { bevel: 0 }); }
    sc.box(cx, 0.28, cz, 2.96, 0.14, 2.96, MAT.nickel, { bevel: 0.05 });
    sc.box(cx, 0.44, cz, 2.6, 0.24, 2.6, LID, { bevel: 0.09, uv: uvAt(cx, cz, 2.6, 2.6) });
  });
  // Mémoire
  DIMM_X.forEach((x, i) => {
    sc.piece({ delay: 0.2 + i * 0.02, from: [0, 2.4, 0] }, () => { sc.box(x, 0.17, 0.2, 0.34, 0.34, 6.5, MAT.black, { bevel: 0.03 }); for (const s of [-1, 1]) sc.box(x, 0.42, 0.2 + s * 3.3, 0.24, 0.8, 0.22, i % 2 ? MAT.graphite : MAT.black, { bevel: 0.04, rot: [s * 0.12, 0, 0] }); });
    sc.piece({ delay: 0.5 + i * 0.07, from: [0, 4.5, 0], open: [0, 0.95, 0] }, () => {
      sc.box(x, 0.78, 0.2, 0.1, 1.1, 6.1, MAT.board, { bevel: 0.01 });
      sc.box(x, 0.98, 0.2, 0.24, 0.9, 5.9, i % 2 ? MAT.aluZ : MAT.anodized, { bevel: 0.05 });
      sc.box(x, 1.45, 0.2, 0.14, 0.05, 5.5, MAT.iceSoft, { bevel: 0.01 });
      for (let k = 0; k < 5; k++) sc.box(x, 1.0, -2.2 + k * 1.2, 0.255, 0.5, 0.06, MAT.black, { bevel: 0 });
    });
  });
  // Radiateurs : embase, caloduc et cadre ; les ailettes viennent se glisser dedans
  sc.piece({ delay: 0.4, from: [0, 3.4, 0], open: [0, 0.8, 0] }, () => {
    for (const k of SINKS) {
      sc.box(k.x, 0.16, k.z, k.w, 0.2, k.d, MAT.aluZ, { bevel: 0.04 });
      const long = k.d > k.w;
      for (const s of [-1, 1]) sc.box(k.x + (long ? 0 : (s * k.w) / 2), 0.72, k.z + (long ? (s * k.d) / 2 : 0), long ? k.w : 0.14, 1.1, long ? 0.14 : k.d, MAT.anodized, { bevel: 0.04 });
    }
    sc.tube([[-5.6, 0.34, 2.6], [-5.6, 0.34, -1], [-5.4, 0.34, -2.6], [-4.4, 0.34, -3.1], [0.4, 0.34, -3.1]], 0.13, MAT.gold, { seg: 40, sides: 10 });
  });
  // Condensateurs, selfs, connecteurs
  sc.piece({ delay: 0.34, from: [0, 2.6, 0] }, () => {
    for (let i = 0; i < 7; i++) sc.box(-4.1, 0.24, -1.7 + i * 0.72, 0.52, 0.46, 0.56, MAT.graphite, { bevel: 0.06 });
    for (let i = 0; i < 6; i++) sc.box(-3.6 + i * 0.72, 0.24, -1.85, 0.56, 0.46, 0.5, MAT.graphite, { bevel: 0.06 });
    const cap = (x: number, z: number, h = 0.62) => sc.cyl(x, h / 2, z, 0.18, h, MAT.black, { seg: fine ? 16 : 10, bevel: 0.03, cap: MAT.steel });
    for (let i = 0; i < 9; i++) cap(-7.4 + (i % 3) * 0.5, 2.4 + Math.floor(i / 3) * 0.55);
    for (let i = 0; i < 8; i++) cap(1.4, -2.4 + i * 0.62, 0.5);
    for (let i = 0; i < 6; i++) cap(6.4 + (i % 2) * 0.5, -4.6 + Math.floor(i / 2) * 0.52, 0.7);
  });
  sc.piece({ delay: 0.36, from: [0, 2, 0] }, () => {
    for (const z of [3.9, 4.75]) { sc.box(-3.4, 0.24, z, 7.2, 0.48, 0.34, MAT.black, { bevel: 0.04 }); sc.box(-3.4, 0.36, z, 7.26, 0.2, 0.4, MAT.steel, { bevel: 0.03 }); sc.box(-3.4, 0.485, z, 6.9, 0.02, 0.1, MAT.gold, { bevel: 0 }); }
    // Mémoire flash et son dissipateur
    sc.box(3.9, 0.12, 4.5, 4.4, 0.06, 1, MAT.board, { bevel: 0.01 }); sc.box(3.8, 0.24, 4.5, 3.7, 0.18, 0.94, MAT.aluX, { bevel: 0.04 }); sc.screw(6.05, 0.2, 4.5, 0.11);
    // Alimentation
    sc.box(7.7, 0.36, 1.2, 0.9, 0.7, 4.4, MAT.black, { bevel: 0.05 });
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) sc.box(7.7 + s * 0.2, 0.72, -0.72 + i * 0.35, 0.22, 0.02, 0.22, MAT.gold, { bevel: 0 });
    // Contrôleur réseau
    sc.box(3.9, 0.12, -4.2, 1.9, 0.14, 1.9, MAT.board, { bevel: 0.02 }); sc.box(3.9, 0.24, -4.2, 1.2, 0.12, 1.2, MAT.chip, { bevel: 0.03 });
  });
  // Ports réseau
  SFP.forEach(([x, y, z], i) => sc.piece({ delay: 0.3 + i * 0.03, from: [0, 0, -4] }, () => {
    sc.box(x, y, z, 1.18, 0.84, 1.9, MAT.steel, { bevel: 0.03 }); sc.box(x, y, z - 0.96, 0.94, 0.6, 0.04, MAT.black, { bevel: 0 });
    for (const s of [-1, 1]) sc.box(x + s * 0.3, y + 0.34, z - 0.97, 0.09, 0.05, 0.05, s < 0 ? MAT.ice : MAT.signal, { bevel: 0 });
    if (layered) { sc.box(x, y - 0.04, z - 1.35, 0.62, 0.42, 0.9, MAT.cableBlue, { bevel: 0.06 }); sc.cyl(x, y - 0.04, z - 2, 0.17, 0.6, MAT.black, { seg: 10, rot: [Math.PI / 2, 0, 0], r2: 0.11 }); }
  }));
  sc.piece({ delay: 0.33, from: [0, 0, -4] }, () => { for (const x of [0.2, 1.7]) { sc.box(x, 0.52, -5.4, 1.3, 1, 1.5, MAT.aluZ, { bevel: 0.04 }); sc.box(x, 0.5, -6.16, 0.9, 0.62, 0.03, MAT.black, { bevel: 0 }); } });
  if (fine) sc.piece({ delay: 0.3, from: [0, 1.4, 0] }, () => { for (let i = 0; i < 26; i++) { const w = 0.3 + r() * 0.55; sc.box(-8 + r() * 16, 0.08, r() < 0.5 ? -4.6 + r() * 1.2 : 5.4, w, 0.14, w * (0.6 + r() * 0.4), MAT.chip, { bevel: 0.02 }); } });
  // Capot de verre fumé, son cadre
  if (gl && layered) {
    const lid = { delay: 0.86, from: [0, 6.5, 0] as V3, open: [0, 4.2, 0] as V3 };
    sc.piece(lid, () => {
      for (const s of [-1, 1]) { sc.box(0, 2.1, s * 6.62, 18.7, 0.3, 0.34, MAT.graphite, { bevel: 0.06 }); sc.box(s * 9.18, 2.1, 0, 0.34, 0.3, 12.9, MAT.graphite, { bevel: 0.06 }); }
      for (const s of [-1, 1]) for (const t of [-1, 1]) sc.screw(s * 9.18, 2.27, t * 6.62, 0.14);
      sc.box(0, 2.0, 6.42, 17.6, 0.05, 0.05, MAT.ice, { bevel: 0 });
    });
    gl.piece(lid, () => gl.box(0, 2.1, 0, 18.1, 0.1, 13, GLASS.thin, { bevel: 0.02 }));
  }
}

/** Serveur 1U/2U ouvert : façade, disques, ventilateurs, carte, alimentations. Largeur 17,6 (x), profondeur 26 (z). */
export function server(sc: Sculpt, fine: boolean, o: { board?: boolean; lid?: boolean } = {}) {
  sc.piece({ delay: 0, from: [0, -4, 0] }, () => {
    sc.box(0, -0.1, 0, 18, 0.2, 27, MAT.anodized, { bevel: 0.05 }); sc.box(-0.2, 0.04, -2.6, 16.6, 0.08, 18, MAT.board, { bevel: 0.02 });
    for (const s of [-1, 1]) { sc.box(s * 9, 1, 0, 0.18, 2.4, 27, MAT.aluZ, { bevel: 0.05 }); sc.box(s * 9.25, 1, 0, 0.3, 0.7, 25, MAT.steel, { bevel: 0.05 }); }
    sc.box(0, 1, -13.4, 18, 2.4, 0.2, MAT.graphite, { bevel: 0.05 });
  });
  // Façade : douze disques à tirer
  sc.piece({ delay: 0.1, from: [0, 0, 5] }, () => {
    sc.box(0, 1, 13.1, 18.2, 2.5, 0.5, MAT.anodized, { bevel: 0.06 });
    for (let i = 0; i < 8; i++) {
      const x = -7.6 + i * 2.05;
      sc.box(x, 1, 13.5, 1.9, 2.1, 0.5, MAT.graphite, { bevel: 0.06 }); sc.box(x, 1.05, 13.78, 1.5, 1.3, 0.08, MAT.perf, { bevel: 0.02 });
      sc.box(x - 0.6, 0.18, 13.8, 0.4, 0.16, 0.1, MAT.aluX, { bevel: 0.03 }); sc.box(x + 0.6, 0.18, 13.8, 0.12, 0.12, 0.06, i % 3 ? MAT.ice : MAT.signal, { bevel: 0 });
    }
    for (const s of [-1, 1]) sc.box(s * 9.5, 1, 13.6, 0.9, 2.3, 0.6, MAT.aluY, { bevel: 0.1 });
  });
  // Rampe de ventilation
  for (let i = 0; i < 6; i++) sc.piece({ delay: 0.3 + i * 0.05, from: [0, 5, 0], turn: [0, 0, 0] }, () => {
    const x = -7.2 + i * 2.88, z = 7.6;
    sc.box(x, 1.15, z, 2.6, 2.2, 0.14, MAT.black, { bevel: 0.04 }); sc.box(x, 1.15, z + 1.2, 2.6, 2.2, 0.14, MAT.black, { bevel: 0.04 });
    sc.ring(x, 1.15, z + 0.6, 0.94, 1.14, 1.3, MAT.graphite, { rot: [Math.PI / 2, 0, 0], seg: fine ? 28 : 16 });
    sc.cyl(x, 1.15, z + 1.3, 0.38, 0.12, MAT.aluY, { rot: [Math.PI / 2, 0, 0], seg: 16 });
    for (let b = 0; b < 7; b++) { const a = (b / 7) * Math.PI * 2; sc.box(x + Math.cos(a) * 0.62, 1.15 + Math.sin(a) * 0.62, z + 1.2, 0.56, 0.3, 0.05, MAT.black, { bevel: 0, rot: [0.5, 0, a] }); }
  });
  // Alimentations redondantes
  for (const s of [0, 1]) sc.piece({ delay: 0.55 + s * 0.08, from: [0, 0, -8] }, () => {
    sc.box(6.2, 0.62 + s * 1.12, -9.4, 5, 1.02, 7.4, MAT.graphite, { bevel: 0.05 }); if (s) sc.box(6.2, 2.27, -9.4, 3.4, 0.03, 2.2, MAT.anodized, { bevel: 0 }); sc.box(6.2, 0.62 + s * 1.12, -5.68, 4.4, 0.8, 0.06, MAT.perf, { bevel: 0 });
  });
  if (o.board !== false) sc.at([-1.2, 0.3, -3.4], null, () => motherboard(sc, null, fine, false), 0.86);
}

/** Une baie complète, façade vers -X. Largeur 2,5 (z), hauteur 7,6, profondeur 2,4 (x). */
export function rack(sc: Sculpt, seed: number, skip = -1) {
  const r = rng(seed), H = 7.6, W = 2.46, D = 2.4;
  const flat = { bevel: 0 };
  sc.piece({ delay: 0, from: [0, -8.6, 0] }, () => {
    for (const s of [-1, 1]) { sc.box(D / 2, H / 2, (s * W) / 2, D, H, 0.07, MAT.anodized, { bevel: 0.02 }); sc.box(0.02, H / 2, s * (W / 2 - 0.06), 0.1, H, 0.12, MAT.aluY, { bevel: 0.03 }); }
    sc.box(D / 2, H + 0.05, 0, D, 0.14, W + 0.06, MAT.anodized, { bevel: 0.03 }); sc.box(D / 2, 0.08, 0, D, 0.16, W, MAT.anodized, { bevel: 0.03 });
    sc.box(D - 0.1, H / 2, 0, 0.05, H, W, MAT.black, flat);
    const U = 0.31; let u = 0;
    const face = -0.02;
    while (u < 23) {
      const y = 0.36 + u * U, k = u < 3 ? 'ups' : u >= 19 && u < 21 ? 'switch' : u === 21 ? 'patch' : r() < 0.42 ? 'disk' : r() < 0.85 ? 'one' : 'blank';
      const n = k === 'ups' ? 3 : k === 'disk' ? 2 : 1, h = U * n, cy = y + h / 2 - U / 2, w = W - 0.26;
      if (u === skip) { u++; continue; }
      if (k === 'ups') {
        sc.box(0.5, cy, 0, 1, h - 0.03, w, MAT.graphite, { bevel: 0.03 }); sc.box(face, cy, -0.3, 0.04, h * 0.7, w * 0.6, MAT.perf, flat); sc.box(face - 0.02, cy + 0.12, 0.72, 0.03, 0.24, 0.4, MAT.iceSoft, flat);
      } else if (k === 'disk') {
        sc.box(0.5, cy, 0, 1, h - 0.02, w, MAT.anodized, { bevel: 0.02 });
        for (let a = 0; a < 6; a++) for (let b = 0; b < 2; b++) {
          const z = -w / 2 + ((a + 0.5) * w) / 6, yy = cy + (b - 0.5) * (h / 2 - 0.02);
          sc.box(face, yy, z, 0.06, h / 2 - 0.05, w / 6 - 0.03, r() < 0.8 ? MAT.graphite : MAT.titanium, flat);
          sc.box(face - 0.045, yy - 0.06, z - 0.05, 0.03, 0.035, w / 6 - 0.16, MAT.aluZ, flat);
          sc.box(face - 0.04, yy + 0.055, z + w / 12 - 0.05, 0.02, 0.026, 0.026, r() < 0.72 ? MAT.ice : MAT.signal, flat);
        }
      } else if (k === 'one') {
        sc.box(0.5, cy, 0, 1, h - 0.02, w, r() < 0.3 ? MAT.titanium : MAT.graphite, { bevel: 0.02 });
        sc.box(face, cy, -0.16, 0.02, h - 0.12, w * 0.62, MAT.perf, flat);
        for (let a = 0; a < 3; a++) sc.box(face - 0.01, cy, w / 2 - 0.12 - a * 0.1, 0.02, 0.03, 0.045, a === 0 ? MAT.ice : a === 1 ? MAT.signal : MAT.black, flat);
        for (const s of [-1, 1]) sc.box(face - 0.05, cy, s * (w / 2 - 0.03), 0.08, h - 0.08, 0.05, MAT.aluY, flat);
      } else if (k === 'switch') {
        sc.box(0.5, cy, 0, 1, h - 0.02, w, MAT.aluZ, { bevel: 0.02 });
        for (let a = 0; a < 12; a++) for (let b = 0; b < 2; b++) {
          const z = -w / 2 + 0.2 + a * 0.148, yy = cy + (b - 0.5) * 0.12;
          sc.box(face, yy, z, 0.02, 0.09, 0.115, MAT.black, flat);
          if (r() < 0.7) sc.box(face - 0.05, yy, z, 0.1, 0.07, 0.09, r() < 0.5 ? MAT.cableBlue : MAT.cable, flat);
          if (r() < 0.6) sc.box(face - 0.012, yy + (b - 0.5) * 0.1, z, 0.015, 0.012, 0.05, r() < 0.6 ? MAT.ice : MAT.signal, flat);
        }
      } else if (k === 'patch') {
        sc.box(0.5, cy, 0, 1, h - 0.02, w, MAT.black, { bevel: 0.02 });
        for (let a = 0; a < 9; a++) { const z = -w / 2 + 0.24 + a * 0.2; sc.tube([[face - 0.03, cy, z], [face - 0.2, cy - 0.1, z], [face - 0.24, cy - 0.34, z + 0.03], [face - 0.05, cy - 0.5 - (a % 2) * 0.14, z]], 0.022, a % 3 ? MAT.cable : MAT.cableBlue, { seg: 7, sides: 4 }); }
      } else sc.box(0.05, cy, 0, 0.1, h - 0.02, w, MAT.anodized, { bevel: 0.02 });
      u += n;
    }
  });
}
