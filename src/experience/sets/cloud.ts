/** L'infrastructure distribuée : des environnements distincts, posés dans la brume et reliés entre eux. */
import { GLASS } from '../kit/hardware';
import { MAT, Sculpt, type Surface } from '../kit/sculpt';
import { ZONES, type ZoneId } from '../plan';
import type { V3 } from '../world';

const TAU = Math.PI * 2;
const PALE: Surface = { c: [0.5, 0.52, 0.55], metal: 0.85, rough: 0.4, pat: 1 };
/** Une plateforme : dalle usinée, ceinture technique, liseré, patins d'attente dessous. */
function platform(sc: Sculpt, w: number, d: number, delay: number) {
  sc.piece({ delay, from: [0, -9, 0], turn: [0, 0.35, 0] }, () => {
    sc.plate(0, 0, 0, w, d, 0.5, 0.9, PALE, { bevel: 0.08 });
    sc.plate(0, -0.55, 0, w - 0.8, d - 0.8, 0.62, 0.7, MAT.anodized, { bevel: 0.06 });
    sc.plate(0, -1.1, 0, w - 2.4, d - 2.4, 0.5, 0.6, MAT.graphite, { bevel: 0.06 });
    for (const s of [-1, 1]) { sc.box(0, -0.52, s * (d / 2 - 0.38), w - 3, 0.06, 0.06, MAT.ice, { bevel: 0 }); for (let i = 0; i < 9; i++) sc.box(-w * 0.36 + (i * w * 0.72) / 8, -0.7, s * (d / 2 - 0.38), 0.5, 0.2, 0.06, MAT.black, { bevel: 0 }); }
  });
}
function vitrine(sc: Sculpt, gl: Sculpt, x: number, w: number, h: number, d: number, delay: number) {
  const o = { delay, from: [0, 7, 0] as V3 }, y = 0.25 + h / 2;
  sc.piece(o, () => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) { sc.box(x + (a * w) / 2, y, (b * d) / 2, 0.12, h, 0.12, MAT.aluY, { bevel: 0.03 }); sc.box(x, y + (a * h) / 2, (b * d) / 2, w, 0.12, 0.12, MAT.aluX, { bevel: 0.03 }); sc.box(x + (a * w) / 2, y + (b * h) / 2, 0, 0.12, 0.12, d, MAT.aluZ, { bevel: 0.03 }); }
  });
  gl.piece(o, () => { gl.box(x, y, d / 2, w - 0.1, h - 0.1, 0.05, GLASS.thin, { bevel: 0 }); for (const a of [-1, 1]) gl.box(x + (a * w) / 2, y, 0, 0.05, h - 0.1, d - 0.1, GLASS.thin, { bevel: 0 }); gl.box(x, y + h / 2, 0, w - 0.1, 0.05, d - 0.1, GLASS.thin, { bevel: 0 }); });
}
/** L'annuaire : une chambre ronde dont chaque étage porte une couronne d'identités. */
function vault(sc: Sculpt, gl: Sculpt, r: number, floors: number, delay: number) {
  const h = 1.2 + floors * 0.92;
  sc.piece({ delay, from: [0, -8, 0] }, () => {
    sc.cyl(0, 0, 0, r * 0.8, 0.5, PALE, { seg: 64, bevel: 0.08 }); sc.cyl(0, -0.5, 0, r * 0.7, 0.6, MAT.anodized, { seg: 64, bevel: 0.06 });
    sc.ring(0, 0.27, 0, r * 0.72, r * 0.74, 0.05, MAT.ice, { seg: 64, bevel: 0 });
    sc.cyl(0, h / 2, 0, r * 0.3, h, MAT.anodized, { seg: 40, bevel: 0.05 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; sc.box(Math.cos(a) * r * 0.302, h / 2, Math.sin(a) * r * 0.302, 0.05, h - 0.8, 0.07, i % 3 ? MAT.black : MAT.signal, { bevel: 0, rot: [0, -a, 0] }); }
  });
  for (let i = 0; i <= floors; i++) sc.piece({ delay: delay + 0.1 + i * 0.04, from: [0, 6, 0] }, () => sc.ring(0, 0.52 + i * 0.92, 0, r * 0.3, r * 0.62, 0.07, i === floors ? MAT.aluX : MAT.titanium, { seg: 64, bevel: 0.02 }));
  gl.piece({ delay: delay + 0.3, from: [0, 6, 0] }, () => gl.ring(0, h / 2 + 0.2, 0, r * 0.7, r * 0.72, h - 0.2, GLASS.thin, { seg: 64, bevel: 0 }));
}

export const TUNNEL: V3[] = [[-6, -7.4, -152], [-6.4, -2, -152.6], [-6.4, 4, -154.8], [-5.8, 9, -158.6], [-5, 12.6, -162.6]];
export function cloud(sc: Sculpt, gl: Sculpt) {
  const place = (id: ZoneId, fn: () => void) => { const c = ZONES[id].c; sc.at(c, null, () => gl.at(c, null, fn)); };
  place('region', () => {
    platform(sc, 20.5, 14.6, 0.2);
    for (const x of [-6, 0, 6]) { sc.piece({ delay: 0.34, from: [0, 3, 0] }, () => sc.box(x, 0.36, 0, 4.9, 0.24, 11.9, MAT.graphite, { bevel: 0.05 })); vitrine(sc, gl, x, 4.9, 4.7, 11.9, 0.46 + (x + 6) * 0.012); }
    // Les zones se parlent : trois liaisons redondantes entre chaque
    for (const x of [-3, 3]) for (let i = 0; i < 3; i++) sc.piece({ delay: 0.6, from: [0, 2, 0] }, () => { sc.cyl(x, 0.62, -4 + i * 4, 0.13, 1.1, MAT.cableBlue, { seg: 12, rot: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) sc.cyl(x + s * 0.5, 0.62, -4 + i * 4, 0.2, 0.2, MAT.steel, { seg: 12, rot: [0, 0, Math.PI / 2] }); });
  });
  place('learn', () => { platform(sc, 9.4, 9.4, 0.1); vitrine(sc, gl, 0, 8.4, 3.1, 8.4, 0.4); });
  // Périphérie Cloudflare : l'anneau par lequel tout entre, vérifié avant de descendre
  place('edge', () => {
    const X = Math.PI / 2;
    sc.piece({ delay: 0.24, from: [0, 0, 12], turn: [0, 0, 2] }, () => { sc.ring(0, 0, 0, 4.1, 4.9, 1.1, MAT.titanium, { seg: 72, bevel: 0.12, rot: [X, 0, 0] }); sc.ring(0, 0, 0, 3.98, 4.12, 0.5, MAT.ice, { seg: 72, bevel: 0, rot: [X, 0, 0] }); });
    sc.piece({ delay: 0.34, from: [0, 0, 16], turn: [0, 0, -2] }, () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; sc.box(Math.cos(a) * 5.3, Math.sin(a) * 5.3, 0, 0.9, 1.5, 1.7, i % 3 ? MAT.anodized : MAT.aluZ, { bevel: 0.08, rot: [0, 0, a] }); sc.box(Math.cos(a) * 5.3, Math.sin(a) * 5.3, 0.87, 0.4, 0.1, 0.05, i % 3 ? MAT.ice : MAT.signal, { bevel: 0, rot: [0, 0, a] }); } });
    sc.piece({ delay: 0.44, from: [0, 0, 9] }, () => { sc.ring(0, 0, -0.9, 3.1, 3.3, 0.3, MAT.anodized, { seg: 60, rot: [X, 0, 0] }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; sc.box(Math.cos(a) * 3.7, Math.sin(a) * 3.7, -0.9, 0.9, 0.12, 0.12, MAT.steel, { bevel: 0.02, rot: [0, 0, a] }); } });
  });
  // L'environnement local, et le tunnel qui le publie sans rien ouvrir
  place('local', () => { platform(sc, 9.4, 9.4, 0.02); });
  gl.piece({ delay: 0.6, from: [0, 0, 0], grow: 0.6 }, () => gl.tube(TUNNEL, 1.05, GLASS.core, { seg: 60, sides: 20 }));
  TUNNEL.forEach(([x, y, z], i) => { if (i === 0) return; const p = TUNNEL[i - 1]; sc.piece({ delay: 0.5 + i * 0.06, from: [0, 0, 5] }, () => sc.ring((x + p[0]) / 2, (y + p[1]) / 2, (z + p[2]) / 2, 1.06, 1.3, 0.3, MAT.titanium, { seg: 32, bevel: 0.05, rot: Sculpt.aim([x - p[0], y - p[1], z - p[2]]) })); });
  place('entra', () => vault(sc, gl, 5, 5, 0.3));
  place('iam', () => vault(sc, gl, 6, 4, 0.4));
  place('intune', () => platform(sc, 12.6, 11.8, 0.26));
}
