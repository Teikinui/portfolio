/** Le centre de données et les portes de sécurité. */
import { MAT, Sculpt } from '../kit/sculpt';
import { GATES, gateZ } from '../plan';
import { W, type V3 } from '../world';

const TAU = Math.PI * 2, X = Math.PI / 2;

/** L'ossature de l'allée : portiques, chemins de câbles, faisceaux. Repère local : sol à y = 0, z négatif vers le fond. */
export function aisle(sc: Sculpt, fine: boolean) {
  const L = W.hall.z0 - W.hall.z1;
  for (let i = 0; i <= 6; i++) sc.piece({ delay: i / 7, from: [0, 8, 0] }, () => {
    const z = -i * (L / 6);
    for (const s of [-1, 1]) { sc.box(s * 5.4, 5.6, z, 0.36, 11.2, 0.5, MAT.anodized, { bevel: 0.05 }); sc.box(s * 5.2, 5.6, z + 0.27, 0.05, 10.4, 0.05, MAT.iceSoft, { bevel: 0 }); }
    sc.box(0, 11.1, z, 11.2, 0.4, 0.6, MAT.anodized, { bevel: 0.05 });
  });
  // Faisceaux : douze câbles, gainés par paquets, dans le chemin
  const n = fine ? 9 : 5;
  for (let k = 0; k < n; k++) sc.piece({ delay: 0.1 + k * 0.05, from: [0, 3, 0] }, () => {
    const x = -1.1 + (2.2 * k) / (n - 1), pts: V3[] = [];
    for (let i = 0; i <= 14; i++) pts.push([x + Math.sin(i * 1.7 + k) * 0.06, 9.12 + 0.05 * Math.sin(i * 2.1 + k * 2), 3 - (i * (L + 6)) / 14]);
    sc.tube(pts, k % 3 === 0 ? 0.1 : 0.07, k % 3 === 1 ? MAT.cableBlue : MAT.cable, { seg: 70, sides: 6 });
  });
  // Descentes vers les baies
  for (let i = 0; i < (fine ? 14 : 8); i++) sc.piece({ delay: 0.2 + (i / 14) * 0.7, from: [0, 3, 0] }, () => {
    const z = -4 - i * (fine ? 5.6 : 9.6), s = i % 2 ? 1 : -1;
    for (let k = 0; k < 3; k++) sc.tube([[s * 1.2, 9.1, z + k * 0.12], [s * 2.2, 9.5, z - 0.2 + k * 0.12], [s * 3.2, 9.1, z - 0.4 + k * 0.12], [s * 3.4, 7.6, z - 0.4 + k * 0.12]], 0.05, k === 1 ? MAT.cableBlue : MAT.cable, { seg: 18, sides: 5 });
  });
}

/** Quatre portes : huit lames referment l'ouverture, douze verrous la tiennent. */
export function gates(sc: Sculpt, fine: boolean) {
  const R = 6.9, seg = fine ? 96 : 56;
  for (let g = 0; g < GATES; g++) {
    const z = gateZ(g) - W.gates.z0, d = g * 0.2, od = g / (GATES - 1);
    sc.piece({ delay: d, from: [0, 0, -5], turn: [0, 0, 1.2], pivot: [0, 0, z] }, () => {
      sc.ring(0, 0, z, R, R + 0.62, 1.7, g % 2 ? MAT.graphite : MAT.titanium, { seg, bevel: 0.12, rot: [X, 0, 0] });
      sc.ring(0, 0, z + 0.9, R + 0.1, R + 0.2, 0.06, MAT.ice, { seg, bevel: 0, rot: [X, 0, 0] });
      sc.ring(0, 0, z - 0.2, R + 0.62, R + 2.9, 0.5, MAT.anodized, { seg, bevel: 0.08, rot: [X, 0, 0] });
      for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU; sc.at([Math.cos(a) * (R + 2.6), Math.sin(a) * (R + 2.6), z + 0.1], null, () => sc.screw(0, 0, 0, 0.17, [X, 0, 0])); }
    });
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * TAU, a1 = ((i + 1) / 8) * TAU, am = (a0 + a1) / 2, c = Math.cos(am), s = Math.sin(am), arc: number[][] = [];
      for (let k = 0; k <= 6; k++) { const a = a0 + ((a1 - a0) * k) / 6; arc.push([Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02)]); }
      sc.piece({ delay: d + 0.1 + i * 0.01, from: [c * 7.4, s * 7.4, 0], open: [c * 7.4, s * 7.4, 0], openDelay: od }, () => {
        // Chaque lame a son dessous : une rainure lumineuse sur l'arête, un renfort au milieu
        sc.extrude([[0, 0], ...arc], [], 0.34, i % 2 ? MAT.graphite : MAT.anodized, { bevel: 0.05, z: z - 0.7 - (i % 2) * 0.06 });
        sc.at([0, 0, z - 0.46], [0, 0, am], () => {
          sc.box(3.9, 0, 0, 4.4, 0.62, 0.22, MAT.aluX, { bevel: 0.06 }); sc.box(3.9, 0, 0.13, 3.6, 0.06, 0.04, g === GATES - 1 ? MAT.signal : MAT.ice, { bevel: 0 });
          for (const x of [2, 5.8]) sc.screw(x, 0, 0.12, 0.14, [X, 0, 0]);
          sc.box(5.4, 1.35, -0.02, 1.5, 0.2, 0.12, MAT.black, { bevel: 0.02 }); sc.box(5.4, -1.35, -0.02, 1.5, 0.2, 0.12, MAT.black, { bevel: 0.02 });
        });
      });
    }
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, c = Math.cos(a), s = Math.sin(a); sc.piece({ delay: d + 0.2, from: [c * 2, s * 2, 0], open: [c * 1.1, s * 1.1, 0], openDelay: Math.max(0, od - 0.06) }, () => { sc.at([c * (R + 0.4), s * (R + 0.4), z + 0.5], [0, 0, a - X], () => { sc.cyl(0, 0, 0, 0.24, 1.7, MAT.steel, { seg: 14, bevel: 0.06 }); sc.box(0, 0.9, 0, 0.9, 0.5, 0.7, MAT.aluY, { bevel: 0.07 }); }); }); }
  }
}
