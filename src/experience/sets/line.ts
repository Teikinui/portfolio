/** La ligne d'automatisation, le noyau de l'agent. */
import { GLASS } from '../kit/hardware';
import { MAT, Sculpt } from '../kit/sculpt';
import { GANTRY_X, LANES, TOOLS } from '../plan';
import { W, type V3 } from '../world';

const TAU = Math.PI * 2, X = Math.PI / 2;

/** Quatre convoyeurs, trois portiques. Repère local : W.line. */
export function assembly(sc: Sculpt, gl: Sculpt, fine: boolean) {
  const L = 62;
  LANES.forEach((wz, k) => {
    const z = wz - W.line[2];
    sc.piece({ delay: k * 0.06, from: [-30, 0, 0] }, () => {
      for (const s of [-1, 1]) { sc.box(0, 1.32, z + s * 1.9, L, 0.5, 0.24, MAT.aluX, { bevel: 0.05 }); sc.box(0, 1.32, z + s * 2.04, L, 0.1, 0.05, MAT.black, { bevel: 0 }); }
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { sc.box(-28 + i * 7, 0.55, z + s * 1.7, 0.3, 1.1, 0.3, MAT.anodized, { bevel: 0.04 }); sc.cyl(-28 + i * 7, 0.05, z + s * 1.7, 0.34, 0.1, MAT.steel, { seg: 12 }); }
      sc.box(0, 1.6, z - 1.9, L, 0.04, 0.05, k % 2 ? MAT.signal : MAT.ice, { bevel: 0 });
    });
    sc.piece({ delay: 0.12 + k * 0.06, from: [-30, 0, 0] }, () => { const n = fine ? 58 : 30; for (let i = 0; i < n; i++) sc.cyl(-L / 2 + 0.6 + (i * (L - 1.2)) / (n - 1), 1.5, z, 0.16, 3.5, i % 2 ? MAT.graphite : MAT.steel, { seg: fine ? 10 : 6, bevel: 0.02, rot: [X, 0, 0] }); });
  });
  GANTRY_X.forEach((wx, g) => {
    const x = wx - W.line[0], w = 29;
    sc.piece({ delay: 0.3 + g * 0.12, from: [0, -14, 0] }, () => { for (const s of [-1, 1]) { sc.box(x, 4.6, s * (w / 2 + 0.4), 1.5, 9.2, 1.1, MAT.anodized, { bevel: 0.1 }); sc.box(x + 0.78, 4.6, s * (w / 2 + 0.4), 0.05, 7.6, 0.1, MAT.ice, { bevel: 0 }); sc.box(x, 0.2, s * (w / 2 + 0.4), 2.6, 0.4, 2, MAT.titanium, { bevel: 0.06 }); } });
    sc.piece({ delay: 0.46 + g * 0.12, from: [0, 11, 0] }, () => {
      sc.box(x, 9.4, 0, 2.2, 1.3, w + 2.2, MAT.anodized, { bevel: 0.12 }); sc.box(x + 1.13, 9.6, 0, 0.06, 0.3, w, MAT.aluZ, { bevel: 0.01 }); sc.box(x + 1.13, 9.1, 0, 0.06, 0.16, w, MAT.aluZ, { bevel: 0.01 });
      sc.box(x, 8.72, 0, 0.5, 0.05, w - 1, g === 1 ? MAT.signal : MAT.ice, { bevel: 0 });
    });
    // Une tête d'outil par ligne ; elle descend quand un module se présente
    LANES.forEach((wz, k) => { const z = wz - W.line[2]; sc.piece({ delay: 0.62 + g * 0.1 + k * 0.03, from: [0, 7, 0], open: [0, -1.7, 0], openDelay: k * 0.12 }, () => {
      sc.box(x, 7.9, z, 1.5, 1.7, 1.7, MAT.aluY, { bevel: 0.1 }); sc.box(x + 0.78, 8.1, z, 0.06, 0.5, 0.9, MAT.black, { bevel: 0.01 }); sc.box(x + 0.82, 8.1, z - 0.2, 0.03, 0.12, 0.3, MAT.ice, { bevel: 0 });
      sc.cyl(x, 6.7, z, 0.3, 1.1, MAT.steel, { seg: 18 }); 
      if (g === 0) { sc.box(x, 6, z, 2.4, 0.3, 2.4, MAT.titanium, { bevel: 0.06 }); for (const a of [-1, 1]) for (const b of [-1, 1]) sc.cyl(x + a * 0.9, 5.65, z + b * 0.9, 0.22, 0.5, MAT.black, { seg: 12, r2: 0.14 }); }
      else if (g === 1) { sc.cyl(x, 5.9, z, 0.95, 0.6, MAT.graphite, { seg: 28 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; sc.cyl(x + Math.cos(a) * 0.55, 5.5, z + Math.sin(a) * 0.55, 0.09, 0.5, MAT.gold, { seg: 8, r2: 0.03 }); } }
      else { sc.box(x, 6, z, 0.7, 0.44, 3, MAT.anodized, { bevel: 0.06 }); sc.box(x, 5.76, z, 0.2, 0.05, 2.7, MAT.ice, { bevel: 0 }); }
    }); });
    gl.piece({ delay: 0.7 + g * 0.1, from: [0, 10, 0] }, () => gl.box(x - 1.9, 6.4, 0, 0.06, 4.4, w - 1.4, GLASS.thin, { bevel: 0 }));
  });
}

/** Le socle de l'agent : couronne de mémoire, verre du noyau. Repère local : W.agent. */
export function core(sc: Sculpt, gl: Sculpt, fine: boolean) {
  const seg = fine ? 80 : 48;
  sc.piece({ delay: 0.05, from: [0, -8, 0] }, () => {
    sc.ring(0, -8, 0, 5.6, 9.1, 0.5, MAT.anodized, { seg, bevel: 0.08 }); sc.ring(0, -7.72, 0, 6.5, 6.6, 0.06, MAT.signal, { seg, bevel: 0 }); sc.ring(0, -7.72, 0, 8.3, 8.4, 0.06, MAT.ice, { seg, bevel: 0 });
    for (let k = 0; k < 12; k++) { const a = ((k + 0.5) / 12) * TAU; sc.box(Math.sin(a) * 7.4, -6.9, Math.cos(a) * 7.4, 0.16, 1.7, 2, MAT.aluY, { bevel: 0.04, rot: [0, a, 0] }); }
    sc.cyl(0, -8.4, 0, 4.4, 0.7, MAT.graphite, { seg, bevel: 0.1 }); sc.cyl(0, -6.4, 0, 0.9, 3.6, MAT.anodized, { seg: 32, r2: 0.5 }); sc.cyl(0, -4.5, 0, 1.5, 0.4, MAT.titanium, { seg: 40, bevel: 0.1, r2: 2.1 });
  });
  const [ax, ay, az] = W.agent;
  TOOLS.forEach(([x, y, z], k) => sc.piece({ delay: 0.45 + k * 0.07, from: [(x - ax) * 0.7, 2, (z - az) * 0.7], turn: [0, 1.4, 0] }, () => sc.at([x - ax, y - ay, z - az], null, () => {
    sc.box(0, 0, 0, 3.6, 2.7, 1.4, MAT.graphite, { bevel: 0.14 }); sc.box(0, 0.1, 0.7, 3.1, 2.1, 0.1, MAT.black, { bevel: 0.03 });
    for (const s of [-1, 1]) { sc.box(s * 1.86, 0, 0, 0.14, 2.2, 1.1, MAT.aluY, { bevel: 0.03 }); sc.screw(s * 1.55, -1.2, 0.72, 0.09, [X, 0, 0]); }
    sc.cyl(0, 0, -1, 0.5, 0.7, MAT.steel, { seg: 20, rot: [X, 0, 0] }); sc.box(0, -1.2, 0.74, 1.4, 0.06, 0.04, k % 2 ? MAT.signal : MAT.ice, { bevel: 0 });
  })));
  gl.piece({ delay: 0.3, grow: 0.3, pivot: [0, 0, 0] }, () => gl.sphere(0, 0, 0, 3.7, GLASS.edge, fine ? 40 : 24));
}
/** Trois anneaux articulés : ils tournent autour du noyau, chacun sur son axe. */
export function gimbal(sc: Sculpt, i: number, fine: boolean) {
  const r = 4.5 + i * 0.72, seg = fine ? 96 : 56;
  sc.piece({ delay: 0.2 + i * 0.14, from: [0, 5, 0], turn: [2.2, 0, 0], pivot: [0, 0, 0] }, () => {
    sc.ring(0, 0, 0, r, r + 0.3, 0.52, [MAT.titanium, MAT.anodized, MAT.aluX][i], { seg, bevel: 0.07 }); sc.ring(0, 0, 0, r - 0.03, r + 0.01, 0.08, i === 1 ? MAT.signal : MAT.ice, { seg, bevel: 0 });
    for (const s of [-1, 1]) { sc.cyl(s * (r + 0.42), 0, 0, 0.3, 0.7, MAT.steel, { seg: 18, rot: [0, 0, X] }); sc.box(s * (r + 0.15), 0, 0, 0.5, 0.8, 0.9, MAT.graphite, { bevel: 0.1 }); }
    for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * TAU; sc.box(Math.cos(a) * (r + 0.32), 0, Math.sin(a) * (r + 0.32), 0.06, 0.2, 0.5, MAT.black, { bevel: 0, rot: [0, -a, 0] }); }
  });
}
export const playbook = (gl: Sculpt, sc: Sculpt) => {
  const o = { delay: 0, from: [0, 0, -8] as V3, turn: [0, 1, 0] as V3 };
  sc.piece(o, () => { for (const s of [-1, 1]) { sc.box(s * 4.5, 0, 0, 0.16, 8.8, 0.3, MAT.aluY, { bevel: 0.04 }); sc.box(0, s * 4.4, 0, 9.2, 0.16, 0.3, MAT.aluX, { bevel: 0.04 }); } sc.box(0, 4.28, 0.1, 8.6, 0.04, 0.05, MAT.signal, { bevel: 0 }); });
  gl.piece(o, () => gl.box(0, 0, 0, 8.9, 8.7, 0.08, GLASS.pane, { bevel: 0 }));
};
