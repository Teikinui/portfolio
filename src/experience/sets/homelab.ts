/** Le Home Lab : un trajet unique, de gauche à droite, que la requête parcourt sous les yeux du visiteur. */
import { GLASS } from '../kit/hardware';
import { MAT, Sculpt, type Surface } from '../kit/sculpt';
import { CONTAINERS, LAB, SERVICES } from '../plan';
import { W, type V3 } from '../world';

const X = Math.PI / 2;
export const LAB_ORIGIN: V3 = [W.lab.x[0], W.lab.y, W.lab.z];
const loc = ([x, y, z]: V3): V3 => [x - LAB_ORIGIN[0], y - LAB_ORIGIN[1], z - LAB_ORIGIN[2]];
const span = W.lab.x[5] - W.lab.x[0], when = (x: number) => Math.min(1, Math.max(0, x / span));
const SHELL: Surface = { c: [0.05, 0.052, 0.058], metal: 0.6, rough: 0.46, pat: 1 };

export function homelab(sc: Sculpt, gl: Sculpt, fine: boolean) {
  // 1. Internet : un globe filaire porté par un pied d'instrument
  { const [x, y, z] = loc(LAB.internet), seg = fine ? 64 : 40;
    sc.piece({ delay: 0, from: [0, -10, 0] }, () => {
      sc.cyl(x, 0.3, z, 3.2, 0.6, MAT.anodized, { seg: 48, bevel: 0.1 }); sc.ring(x, 0.62, z, 2.7, 2.78, 0.05, MAT.ice, { seg: 48, bevel: 0 }); sc.cyl(x, 1.7, z, 0.4, 2.3, MAT.titanium, { seg: 24 });
      sc.ring(x, y, z, 5.5, 5.8, 0.34, MAT.aluX, { seg, bevel: 0.07, rot: [X, 0, 0.4] }); });
    sc.piece({ delay: 0.02, from: [-14, 0, 0] }, () => { for (let i = 0; i < 6; i++) sc.ring(x, y, z, 4.92, 4.99, 0.05, MAT.titanium, { seg, bevel: 0, rot: [0, (i / 6) * Math.PI, X] }); for (const la of [-0.7, -0.35, 0, 0.35, 0.7]) sc.ring(x, y + Math.sin(la) * 4.95, z, Math.cos(la) * 4.95 - 0.04, Math.cos(la) * 4.95 + 0.04, 0.05, la === 0 ? MAT.signal : MAT.titanium, { seg, bevel: 0 }); });
    gl.piece({ delay: 0.03, grow: 0.5 }, () => gl.sphere(x, y, z, 4.8, GLASS.thin, 28));
  }
  // 2. Cloudflare Zero Trust : le portique de contrôle, vu dans l'axe du trajet
  { const [x, y, z] = loc(LAB.edge), t = when(x), R: V3 = [0, 0, X];
    sc.piece({ delay: t, from: [0, -14, 0] }, () => { sc.ring(x, y, z, 4.5, 5.2, 1.9, MAT.titanium, { seg: 72, bevel: 0.14, rot: R }); for (const s of [-1, 1]) sc.ring(x + s * 0.98, y, z, 4.6, 4.7, 0.05, s < 0 ? MAT.ice : MAT.signal, { seg: 72, bevel: 0, rot: R }); sc.box(x, 1.1, z, 3, 2.2, 7, MAT.anodized, { bevel: 0.14 }); sc.box(x + 1.52, 1.1, z, 0.05, 0.1, 6, MAT.ice, { bevel: 0 }); });
    // Le lecteur : identité, politique, décision
    for (let i = 0; i < 3; i++) sc.piece({ delay: t + 0.03 + i * 0.02, from: [0, 0, 7] }, () => { const zz = z + 3.4, yy = 3.2 + i * 0.9; sc.box(x, yy, zz + 1.4, 1.8, 0.72, 0.3, MAT.graphite, { bevel: 0.06 }); sc.box(x - 0.5, yy, zz + 1.57, 0.36, 0.3, 0.04, MAT.signal, { bevel: 0 }); sc.box(x + 0.3, yy, zz + 1.57, 0.8, 0.08, 0.04, MAT.ice, { bevel: 0 }); });
    gl.piece({ delay: t + 0.04, grow: 0.2, pivot: [x, y, z] }, () => gl.cyl(x, y, z, 4.5, 0.08, GLASS.core, { seg: 64, bevel: 0, rot: R }));
  }
  // 3. Le tunnel : une veine de verre, cerclée, qui part du NAS. Rien n'est ouvert vers l'extérieur
  { const x0 = loc(LAB.edge)[0] + 1.6, x1 = loc(LAB.nas)[0] - 4.2, [, y, z] = loc(LAB.tunnel), y1 = loc(LAB.nas)[1], n = 9;
    const at = (u: number): V3 => [x0 + (x1 - x0) * u, y + (y1 - y) * Math.max(0, (u - 0.55) / 0.45) ** 1.5, z];
    gl.piece({ delay: when((x0 + x1) / 2), grow: 0.9, from: [0, 0, 0] }, () => gl.tube(Array.from({ length: 12 }, (_, i) => at(i / 11)), 1.5, GLASS.core, { seg: 70, sides: 28 }));
    for (let i = 0; i < n; i++) { const [x, yy] = at((i + 0.5) / n); sc.piece({ delay: when(x), from: [0, -9, 0] }, () => {
      sc.ring(x, yy, z, 1.52, 1.86, 0.55, i % 2 ? MAT.graphite : MAT.titanium, { seg: 40, bevel: 0.07, rot: R3 }); sc.ring(x + 0.3, yy, z, 1.6, 1.68, 0.04, MAT.signal, { seg: 40, bevel: 0, rot: R3 });
      if (i % 2) { sc.box(x, (yy - 1.8) / 2, z, 0.34, yy - 1.8, 0.8, MAT.anodized, { bevel: 0.06 }); sc.box(x, 0.12, z, 1.4, 0.24, 2.2, MAT.graphite, { bevel: 0.05 }); }
    }); }
  }
  // 4. Le NAS : quatre baies à la verticale, posé comme un meuble
  { const [x, , z] = loc(LAB.nas), t = when(x);
    sc.piece({ delay: t, from: [0, 12, 0] }, () => {
      sc.box(x, 5, z - 0.4, 8.2, 9, 8, SHELL, { bevel: 0.32 }); sc.box(x, 0.3, z - 0.4, 6.6, 0.6, 6.4, MAT.black, { bevel: 0.08 }); sc.box(x, 5, z + 3.62, 7.6, 8.4, 0.12, MAT.black, { bevel: 0.03 });
      sc.box(x + 3.3, 7.6, z + 3.7, 0.4, 1.9, 0.08, MAT.black, { bevel: 0.02 }); for (let i = 0; i < 4; i++) sc.box(x + 3.3, 8.2 - i * 0.4, z + 3.76, 0.12, 0.12, 0.03, i % 2 ? MAT.signal : MAT.ice, { bevel: 0 }); sc.cyl(x + 3.3, 1.9, z + 3.72, 0.3, 0.12, MAT.steel, { seg: 24, rot: [X, 0, 0] });
    });
    for (let i = 0; i < 4; i++) sc.piece({ delay: t + 0.03 + i * 0.015, from: [0, 0, 8] }, () => { const xx = x - 3 + i * 1.56; sc.box(xx, 5, z + 3.76, 1.42, 7.8, 0.34, MAT.graphite, { bevel: 0.07 }); sc.box(xx, 5.4, z + 3.95, 1, 5.4, 0.05, MAT.perf, { bevel: 0 }); sc.box(xx, 1.9, z + 3.96, 0.9, 0.5, 0.1, MAT.aluX, { bevel: 0.04 }); sc.box(xx, 8.5, z + 3.96, 0.5, 0.08, 0.04, i === 3 ? MAT.signal : MAT.ice, { bevel: 0 }); });
  }
  // 5. Docker : des conteneurs, tous au même format, chacun avec un seul service
  CONTAINERS.forEach((c, k) => { const [x, y, z] = loc(c); sc.piece({ delay: when(x) + (k % 3) * 0.02, from: [0, 9 + k, 0] }, () => {
    const m: Surface = k % 4 === 1 ? { ...MAT.corrugated, c: [0.004, 0.07, 0.42], metal: 0.3 } : k % 3 === 2 ? { ...MAT.corrugated, c: [0.42, 0.44, 0.47] } : MAT.corrugated;
    sc.box(x, y, z, 4.1, 2.1, 2, m, { bevel: 0.03 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) { sc.box(x + a * 2.02, y, z + b * 0.98, 0.16, 2.24, 0.16, MAT.graphite, { bevel: 0.03 }); sc.box(x, y + a * 1.06, z + b * 0.98, 4.1, 0.14, 0.14, MAT.graphite, { bevel: 0.03 }); sc.box(x + a * 2.02, y + b * 1.06, z, 0.2, 0.2, 2.1, MAT.steel, { bevel: 0.04 }); }
  }); });
  // 6. Services : ce qui s'affiche au bout
  SERVICES.forEach((s, k) => { const [x, y, z] = loc(s), o = { delay: when(x) + 0.04 + k * 0.02, from: [0, 7, 0] as V3, turn: [0, 0.9, 0] as V3 };
    sc.piece(o, () => { sc.box(x, y, z, 4.7, 3.2, 0.16, MAT.black, { bevel: 0.05 }); for (const a of [-1, 1]) { sc.box(x + a * 2.36, y, z, 0.08, 3.3, 0.26, MAT.aluY, { bevel: 0.02 }); sc.box(x, y + a * 1.62, z, 4.8, 0.08, 0.26, MAT.aluX, { bevel: 0.02 }); } });
  });
  // L'accès distant : l'ordinateur, puis le retour chiffré WireGuard, sous le plancher de câbles
  { const [x, y, z] = loc(LAB.remote), t = when(x) - 0.02;
    sc.piece({ delay: t - 0.04, from: [0, -8, 0] }, () => { sc.box(x, y - 2.1, z, 11, 0.3, 6.6, MAT.graphite, { bevel: 0.08 }); for (const a of [-1, 1]) sc.box(x + a * 4.8, (y - 2.2) / 2, z, 0.3, y - 2.2, 5.4, MAT.anodized, { bevel: 0.05 }); });
    sc.piece({ delay: t, from: [0, 7, 0] }, () => {
      sc.box(x, y - 1.82, z + 0.6, 7, 0.2, 4.4, MAT.titanium, { bevel: 0.08 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) sc.box(x - 2.86 + c * 0.52, y - 1.7, z + 0.1 - 0.9 + r * 0.44, 0.42, 0.06, 0.34, MAT.black, { bevel: 0.02 }); sc.box(x, y - 1.71, z + 2, 2.2, 0.03, 1, MAT.graphite, { bevel: 0.01 });
      sc.at([x, y - 1.74, z - 1.6], [-0.2, 0, 0], () => { sc.box(0, 2.3, 0, 7, 4.5, 0.16, MAT.graphite, { bevel: 0.07 }); sc.box(0, 2.34, 0.09, 6.6, 4.1, 0.03, MAT.black, { bevel: 0 }); sc.box(0, 3.5, 0.12, 5, 0.1, 0.02, MAT.ice, { bevel: 0 }); for (let i = 0; i < 5; i++) sc.box(-1.6 + (i % 2) * 0.4, 2.9 - i * 0.42, 0.12, 1.4 + (i * 0.7) % 1.6, 0.08, 0.02, i === 2 ? MAT.signal : MAT.iceSoft, { bevel: 0 }); });
    });
    const x0 = loc(LAB.nas)[0], pts: V3[] = [[x - 1, y - 2.3, z], [x - 3, 1.4, z + 1.5], [x - 9, 0.9, z + 2], [x0 + 12, 0.9, z + 2.6], [x0 + 3, 1, z + 2], [x0, 1.4, z + 0.6]];
    sc.piece({ delay: t + 0.02, from: [0, -4, 0] }, () => sc.tube(pts, 0.34, MAT.cable, { seg: fine ? 90 : 50, sides: fine ? 12 : 8 }));
    for (let i = 0; i < 7; i++) { const xx = x - 9 - i * 4.4; if (xx > x0 + 4) sc.piece({ delay: t, from: [0, -3, 0] }, () => { sc.ring(xx, 0.9, z + 2.4, 0.35, 0.56, 0.5, MAT.steel, { seg: 24, rot: R3 }); sc.ring(xx + 0.28, 0.9, z + 2.4, 0.4, 0.46, 0.03, MAT.signal, { seg: 24, bevel: 0, rot: R3 }); }); }
  }
}
const R3: V3 = [0, 0, X];
