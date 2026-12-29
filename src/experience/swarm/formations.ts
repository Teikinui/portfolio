/**
 * Les formations : une même matière (N pièces usinées) prend successivement la forme de chaque
 * chapitre. Elle complète les objets de `sets/` : ailettes, composants, lames, sièges, notes, cartes.
 */
import epitechLogo from '../data/epitech.json';
import users from '../data/users.json';
import { CONTAINERS, GANTRY_X, GATES, gateZ, LAB, LANES, NOTES, SERVERS, SERVER_SCALE, SERVICES, SESSIONS, SLOT, SLOTS, TOOLS, ZONES } from '../plan';
import { CPU, DIMM_X, SFP, SINKS } from '../sets/computer';
import { FINAL, FLOOR, W, type V3 } from '../world';
import { Builder, euler, fit, match, multiply, type Block, type Opts, type Quat } from './builder';

const TAU = Math.PI * 2;
/** Familles : les accolades du logo deviennent les lauriers du prix, les notes deviennent les cadres des plaques. */
const TAG = { brace: 1, letter: 2, module: 3, note: 4 };
type Ctx = { density: number; count: number; prev: Block[] };
export type FormationId =
  | 'module' | 'epitech' | 'stage' | 'cloud' | 'hall' | 'gates' | 'figure' | 'line0' | 'line1' | 'line2'
  | 'agent' | 'lab' | 'blank' | 'configured' | 'jobboard' | 'memory' | 'wall' | 'journey' | 'finalWide' | 'finalTall';

/** Un quartier de composants sur une dalle. */
function district(b: Builder, cx: number, y: number, cz: number, w: number, d: number, min: number, hMax: number, o: Opts & { voids?: number } = {}) {
  for (const r of b.partition({ x: cx, z: cz, w: w - 0.3, d: d - 0.3 }, min, 0.14)) {
    if (b.rand() < (o.voids ?? 0.2)) continue;
    const centre = 1 - Math.min(1, Math.hypot((r.x - cx) / w, (r.z - cz) / d) * 1.7), h = 0.16 + hMax * Math.pow(b.rand(), 2) * (0.35 + centre);
    b.box(r.x, y + h / 2, r.z, r.w, h, r.d, { tone: b.pick([0.1, 0.22, 0.34, 0.5]), rough: b.r(0.28, 0.5), emis: b.rand() < 0.08 ? b.r(0.4, 0.9) : 0, ...(o.delay !== undefined ? { delay: o.delay } : {}) });
  }
}

// ───────────────────────── 01 Le module : ailettes et composants de la carte, en repère local
function module({ density }: Ctx) {
  const b = new Builder(11, density);
  for (const k of SINKS) {
    const long = k.d > k.w, L = long ? k.d : k.w, n = 26;
    for (let i = 0; i < n; i++) { const o = -L / 2 + 0.2 + ((L - 0.4) * i) / (n - 1); b.box(k.x + (long ? 0 : o), 0.78, k.z + (long ? o : 0), long ? k.w * 0.94 : 0.055, 1.04, long ? 0.055 : k.d * 0.94, { tone: 0.62, rough: 0.28, delay: 0.55 + (i / n) * 0.25, lift: 0.8, keep: true }); }
  }
  // Composants montés en surface, en rangées serrées autour des puces
  const row = (x: number, z: number, n: number, step: number, alongX: boolean, big = 1) => {
    for (let i = 0; i < n; i++) {
      const s = 0.1 * big, px = x + (alongX ? i * step : 0), pz = z + (alongX ? 0 : i * step);
      b.box(px, 0.04 * big + 0.01, pz, alongX ? s : s * 2, 0.09 * big, alongX ? s * 2 : s, { tone: b.pick([0.16, 0.5, 0.62]), rough: 0.34, delay: 0.3 + b.rand() * 0.4 });
    }
  };
  for (let i = 0; i < 9; i++) { row(CPU[0] + 2.75 + i * 0.0, -1.6 + i * 0.52, 5, 0.2, true); row(-1.0 + i * 0.4, 3.3, 3, 0.24, false); }
  for (const x of DIMM_X) row(x + 0.36, -2.9, 28, 0.22, false, 0.8);
  for (let i = 0; i < b.n(60); i++) row(b.r(-8, 7.6), b.r(-4.6, 5.4), 3 + Math.floor(b.rand() * 7), b.r(0.18, 0.26), b.rand() < 0.5, b.r(0.7, 1.3));
  for (let i = 0; i < 48; i++) b.box(-6.9 + (i % 24) * 0.3, 0.05, 3.55 + Math.floor(i / 24) * 0.9, 0.1, 0.08, 0.1, { tone: 0.7, rough: 0.2, delay: 0.4 });
  for (let i = 0; i < 14; i++) b.box(b.r(-7.6, 7.4), 0.08, b.r(-4.2, 5.2), 0.1, 0.08, 0.1, { tone: 0.8, emis: 1.9, delay: 0.95 });
  // Le reste de la matière attend dans les ports réseau
  b.sources = SFP.map(([x, y, z]) => [x, y, z - 1.4] as V3);
  return b;
}

// ───────────────────────── 02 EPITECH
export const LOGO_WIDTH = 44;
export const LOGO_Y = 2.1;
function epitech({ density }: Ctx) {
  const b = new Builder(21, density);
  const [ex, , ez] = W.epitech, u = LOGO_WIDTH / epitechLogo.width, rowH = (epitechLogo.height * u) / epitechLogo.rows;
  for (const [row, x0, x1] of epitechLogo.runs) {
    const y = (epitechLogo.rows / 2 - row - 0.5) * rowH, L = (x1 - x0) * u, parts = Math.max(1, Math.round(L / 2.6)), len = L / parts;
    const brace = x0 < 160 || x1 > epitechLogo.width - 160;
    for (let i = 0; i < parts; i++) {
      const cx = (x0 - epitechLogo.width / 2) * u + len * (i + 0.5);
      // Le corps des lettres : des lames qui débordent à peine de la face polie, en retrait
      b.box(ex + cx, LOGO_Y + y, ez - 0.35, len - 0.02, rowH * 0.7, 1.5, { tone: 0.3, rough: 0.36, keep: true, tag: brace ? TAG.brace : TAG.letter, delay: 0.12 + ((cx + 22) / 44) * 0.62 + ((row * 7) % 5) * 0.03 });
    }
  }
  // Trait de lumière au pied du mot
  for (let i = 0; i < 60; i++) b.box(ex - 24 + i * 0.814, -4.02, ez + 1.6, 0.8, 0.05, 0.05, { tone: 0.8, emis: 1.9, delay: 0.75 + Math.abs(i - 30) / 150 });
  b.sources = [-14, -5, 5, 14].map((x) => [ex + x, -5.5, ez - 6] as V3);
  return b;
}

/** Le prix : les accolades du logo s'ouvrent en deux branches de laurier. */
export const AWARD_Y = 8.4;
function stage({ density }: Ctx) {
  const b = new Builder(31, density);
  const [sx, sy, sz] = W.stage;
  for (const side of [-1, 1]) for (let i = 0; i < 40; i++) {
    const t = i / 39, a = -1.32 + t * 2.32, R = 6.15 + 0.5 * Math.sin(t * Math.PI), x = Math.cos(a) * R * side, y = AWARD_Y + Math.sin(a) * R * 1.06, tan = a + Math.PI / 2;
    for (const lean of [-1, 1]) {
      const ang = tan + lean * 0.62, len = 1.5 * (0.55 + 0.45 * Math.sin((t * 0.86 + 0.1) * Math.PI));
      const dx = Math.cos(ang) * len * 0.42, dy = Math.sin(ang) * len * 0.42;
      b.box(sx + x + dx * side, sy + y + dy, sz + 0.12 * lean, len, 0.3, 0.09, { q: multiply(euler(0, 0, side > 0 ? ang : Math.PI - ang), euler(0.5 * lean, 0, 0)), tone: 0.72, rough: 0.26, keep: true, tag: TAG.brace, delay: 0.1 + t * 0.4 });
    }
    b.box(sx + x, sy + y, sz, 0.42, 0.12, 0.12, { q: euler(0, 0, side > 0 ? tan : Math.PI - tan), tone: 0.6, rough: 0.24, keep: true, tag: TAG.brace, delay: 0.1 + t * 0.4 });
  }
  // L'amphithéâtre, vide, tourné vers la scène
  const rows = Math.round(13 * Math.sqrt(density));
  for (let r = 0; r < rows; r++) {
    const R = 15 + r * 2.3, y = sy + 0.4 + r * 0.78, arc = 1.18, n = Math.round((R * arc * 2) / 1.32);
    for (let i = 0; i < n; i++) {
      const v = i / (n - 1) - 0.5, a = v * 2 * arc;
      if (Math.abs(Math.abs(v) - 0.2) < 0.014) continue;
      b.box(sx + Math.sin(a) * R, y, sz + Math.cos(a) * R, 0.96, 0.22, 0.9, { q: euler(0, a, 0), tone: 0.14, rough: 0.42, delay: 0.3 + r * 0.04 });
      b.box(sx + Math.sin(a) * (R + 0.5), y + 0.55, sz + Math.cos(a) * (R + 0.5), 0.96, 0.9, 0.14, { q: multiply(euler(0, a, 0), euler(-0.14, 0, 0)), tone: 0.2, rough: 0.36, delay: 0.32 + r * 0.04 });
    }
  }
  b.sources = [[sx, sy - 1, sz]];
  return b;
}

// ───────────────────────── 03.1 Cloud
function cloud({ density }: Ctx) {
  const b = new Builder(41, density), Z = ZONES, k = 1 / Math.sqrt(density);
  // Région : trois zones de disponibilité, un même plan répété
  for (const dx of [-6, 0, 6]) { const [x, y, z] = Z.region.c; for (const r of b.partition({ x: x + dx, z, w: 4.2, d: 11 }, 0.9 * k, 0.12, 0)) { const h = 0.7 + 2.9 * b.rand() * b.rand(); b.box(r.x, y + 0.5 + h / 2, r.z, r.w, h, r.d, { tone: b.pick([0.16, 0.26, 0.42]), rough: 0.32, emis: b.rand() < 0.3 ? 0.7 : 0 }); } }
  district(b, Z.learn.c[0], Z.learn.c[1] + 0.4, Z.learn.c[2], 7.4, 7.4, 1.1 * k, 1.6);
  district(b, Z.local.c[0], Z.local.c[1] + 0.4, Z.local.c[2], 7.4, 7.4, 1.0 * k, 2.4);
  // Parc d'appareils : des écrans alignés, tous dans le même état
  { const [x, y, z] = Z.intune.c; for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) { const px = x - 4.8 + i * 1.6, pz = z - 4.2 + j * 1.7; b.box(px, y + 1, pz, 1.16, 0.8, 0.07, { q: euler(-0.22, 0, 0), tone: 0.1, rough: 0.22, keep: true }); b.box(px, y + 1.02, pz + 0.05, 1.02, 0.66, 0.03, { q: euler(-0.22, 0, 0), tone: 0.4, blue: 0.55, emis: 0.9, keep: true }); b.box(px, y + 0.54, pz, 0.62, 0.08, 0.5, { tone: 0.5, rough: 0.24 }); } }
  // Annuaire : des anneaux de cartes d'identité
  for (const [zone, n, rings] of [[Z.entra, 26, 5], [Z.iam, 30, 4]] as const) for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r * 0.12, R = zone.r * (0.56 + 0.05 * (r % 2)), [x, y, z] = zone.c;
    b.box(x + Math.sin(a) * R, y + 1 + r * 0.92, z + Math.cos(a) * R, 0.62, 0.78, 0.06, { q: euler(0, a, 0), tone: r % 2 ? 0.3 : 0.55, rough: 0.24, emis: i % 9 === r ? 0.9 : 0, blue: i % 9 === r ? 0.8 : 0 });
  }
  b.sources = [Z.region.c, Z.local.c];
  return b.order((x) => -x.p[2] + x.p[1] * 0.3);
}

// ───────────────────────── 03.2 Centre de données : chemins de câbles, dalles, rangées lointaines
export const RACK_PITCH = 2.62;
function hall({ density }: Ctx) {
  const b = new Builder(51, density), { y, z0, z1 } = W.hall, L = z0 - z1;
  // Rangées extérieures, simplifiées
  for (const lane of [-11.4, 11.4]) for (let z = z0; z > z1; z -= RACK_PITCH) {
    const side = Math.sign(lane); b.box(lane + side * 1, y + 3.8, z, 2, 7.6, RACK_PITCH - 0.12, { tone: 0.1, rough: 0.38 });
    const n = Math.round(9 * density); for (let i = 0; i < n; i++) b.box(lane - side * 0.03, y + 0.6 + (6.7 * (i + 0.5)) / n, z, 0.1, (6.7 / n) * 0.8, RACK_PITCH - 0.36, { tone: b.pick([0.14, 0.2, 0.3]), rough: 0.34, emis: b.rand() < 0.6 ? 0.7 : 0 });
  }
  // Chemin de câbles en échelle, au-dessus de l'allée
  for (const x of [-1.5, 1.5]) for (let z = z0; z > z1; z -= 4) b.box(x, y + 9, z - 2, 0.1, 0.32, 3.96, { tone: 0.55, rough: 0.28 });
  for (let z = z0; z > z1; z -= 0.8 / density) b.box(0, y + 8.9, z, 3, 0.06, 0.14, { tone: 0.5, rough: 0.3 });
  for (const x of [-3.4, 3.4]) for (let z = z0 - 3; z > z1; z -= 6) { b.box(x, y + 10.6, z, 0.22, 0.12, 4.4, { tone: 0.8, emis: 1.9 }); b.box(x, y + 10.72, z, 0.5, 0.12, 4.7, { tone: 0.2 }); }
  // Dalles perforées du plancher technique
  for (let z = z0 + 6; z > z1 - 4; z -= 1.9) for (const x of [-1, 1]) b.box(x * 0.96, y + 0.015, z, 1.86, 0.05, 1.86, { tone: 0.12 + 0.05 * b.rand(), rough: 0.42 });
  b.sources = [[0, y + 9, z0 - L * 0.3], [0, y + 9, z0 - L * 0.7]];
  return b.order((x) => -x.p[2] + Math.abs(x.p[0]) * 0.5);
}

// ───────────────────────── 03.3 Sécurité : la denture des portes
function gates({ density }: Ctx) {
  const b = new Builder(61, density), { x, y } = W.gates;
  for (let g = 0; g < GATES; g++) {
    const z = gateZ(g), n = Math.round(72 * density);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, long = i % 6 === 0;
      b.box(x + Math.cos(a) * 7.95, y + Math.sin(a) * 7.95, z, long ? 1.5 : 0.8, (TAU * 7.95) / n * 0.62, long ? 1.9 : 1.2, { q: euler(0, 0, a), tone: long ? 0.6 : 0.34, rough: 0.28, delay: g * 0.18 + (i / n) * 0.2 });
      b.box(x + Math.cos(a) * 9.4, y + Math.sin(a) * 9.4, z - 0.3, 1.1, (TAU * 9.4) / n * 0.86, 0.5, { q: euler(0, 0, a), tone: 0.12, rough: 0.4, emis: i % 12 === 0 ? 0.8 : 0, delay: g * 0.18 + 0.1 + (i / n) * 0.2 });
    }
    // Cadre mural : de grands panneaux calmes
    for (let i = 0; i < 28; i++) { const a = ((i + 0.5) / 28) * TAU, R = 14.5 + (i % 2) * 0.4; b.box(x + Math.cos(a) * R, y + Math.sin(a) * R, z - 0.8, 7.4, 3.1, 0.6, { q: euler(0, 0, a), tone: 0.08 + 0.04 * (i % 3), rough: 0.4, delay: g * 0.18 + 0.2 }); }
  }
  b.sources = [[x, y - 5, gateZ(0) + 8], [x, y - 5, gateZ(GATES - 1)]];
  return b;
}

/** 3 000 pièces, une par utilisateur : c'est le compte exact de cellules. */
export const FIGURE_WIDTH = 47;
function figure() {
  const b = new Builder(71), cell = FIGURE_WIDTH / users.w, [fx, fy, fz] = W.figure;
  for (let i = 0; i < users.cells.length; i += 2) {
    const x = (users.cells[i] - users.w / 2 + 0.5) * cell, y = (users.cells[i + 1] - users.h / 2 + 0.5) * cell, lit = b.rand() < 0.14;
    b.box(fx + x, fy + y, fz, cell * 0.9, cell * 0.9, cell * (lit ? 2.7 : b.r(1.5, 2.1)), { tone: lit ? 0.4 : 0.02, blue: lit ? 1 : 0, rough: 0.24, keep: true, delay: (users.cells[i] / users.w) * 0.8 + b.rand() * 0.2 });
  }
  // Socle clair, en trois marches larges
  for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) b.box(fx - 32 + j * 8, FLOOR.figure + 0.2 + i * 0.42, fz + 1 - i * 1.6, 7.96, 0.42, 7 - i * 1.4, { tone: 1, rough: 0.6, delay: 0.1 + j * 0.05 });
  b.sources = [[fx, fy, fz - 4]];
  return b;
}

// ───────────────────────── 03.4 Automatisation : la ligne avance d'un poste à chaque étape
/** Avancement d'un module selon les portiques déjà franchis : 0 = vierge, 3 = vérifié. */
export const slotX = (slot: number) => W.line[0] - SLOT * (SLOTS / 2) + slot * SLOT + 1.6;
const passed = (x: number) => GANTRY_X.filter((g) => x > g).length;
function lines(shift: number) {
  return ({ density }: Ctx) => {
    const b = new Builder(81, density), y = W.line[1] + 2.05, fine = density > 0.75;
    LANES.forEach((z, lane) => {
      for (let s = -2; s < SLOTS; s++) {
        const x = slotX(s + shift), lv = passed(x), o = { keep: true, delay: Math.min(1, Math.max(0, 0.45 - s * 0.05 + lane * 0.06)), tag: TAG.module };
        const add = (dx: number, dy: number, dz: number, sx: number, sy: number, sz: number, on: boolean, q: Opts) => b.box(x + dx, y + dy, z + dz, on ? sx : 0, on ? sy : 0, on ? sz : 0, { ...o, ...q });
        // Plateau et châssis
        add(0, 0, 0, 4.3, 0.24, 4.3, true, { tone: 0.5, rough: 0.28 });
        for (const e of [-1, 1]) add(0, 0.5, e * 1.85, 3.7, 0.8, 0.12, true, { tone: 0.16, rough: 0.36 });
        for (const e of [-1, 1]) add(e * 1.85, 0.5, 0, 0.12, 0.8, 3.6, true, { tone: 0.16, rough: 0.36 });
        // Premier portique : les paquets. Deuxième : la configuration. Troisième : l'état vérifié.
        const n = fine ? 4 : 3;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const u = -1.35 + (2.7 * i) / (n - 1), v = -1.35 + (2.7 * j) / (n - 1), h = [0.5, 0.95, 0.7, 1.2][(i * 2 + j + lane) % 4], c = 2.7 / (n - 1);
          add(u, 0.14 + h / 2, v, c * 0.8, h, c * 0.8, lv > 0, { tone: [0.26, 0.42, 0.2, 0.56][(i + j + lane) % 4], rough: 0.3 });
          if ((i + j) % 2 === 0) add(u, 0.2 + h, v, c * 0.5, 0.12, c * 0.5, lv > 1, { tone: 0.4, blue: 1, rough: 0.3 });
        }
        for (const e of [-1, 1]) add(0, 0.92, e * 1.85, 3.5, 0.07, 0.07, lv > 2, { tone: 0.8, emis: 2.1 });
        for (const e of [-1, 1]) add(e * 1.85, 0.92, 0, 0.07, 0.07, 3.5, lv > 2, { tone: 0.8, emis: 2.1 });
      }
    });
    b.sources = LANES.map((z) => [slotX(-2), y, z] as V3);
    return b;
  };
}

// ───────────────────────── 03.5 Intelligence artificielle
function agent({ density }: Ctx) {
  const b = new Builder(91, density), [ax, ay, az] = W.agent;
  // Le noyau : une trame de cubes, dense au centre
  const g = 9;
  for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) for (let l = 0; l < g; l++) {
    const [x, y, z] = [i, j, l].map((v) => (v - (g - 1) / 2) * 0.62), d = Math.hypot(x, y, z);
    if (d > 2.75) continue;
    const lit = b.rand() < 0.1;
    b.box(ax + x, ay + y, az + z, 0.3, 0.3, 0.3, { tone: lit ? 0.8 : 0.34, emis: lit ? 2 : 0, blue: lit ? 0 : 0.15 * b.rand(), rough: 0.24, keep: true, delay: d / 5 });
  }
  // La mémoire : des feuillets rangés en couronne, sous le noyau
  const n = 12, pages = Math.round(18 * density);
  for (let k = 0; k < n; k++) { const a = (k / n) * TAU; for (let i = 0; i < pages; i++) b.box(ax + Math.sin(a) * 7.4 + Math.cos(a) * ((i - pages / 2) * 0.14), ay - 6.7, az + Math.cos(a) * 7.4 - Math.sin(a) * ((i - pages / 2) * 0.14), 0.05, 1.9 + 0.12 * Math.sin(i * 1.3 + k), 1.5, { q: euler(0, a, 0), tone: b.pick([0.3, 0.46, 0.6]), rough: 0.3, emis: i === (k * 5) % pages ? 1.8 : 0, delay: 0.4 + k * 0.03 }); }
  TOOLS.forEach(([x, y, z], k) => { for (let i = 0; i < 9; i++) b.box(x - 0.9 + (i % 3) * 0.9, y - 0.5 + Math.floor(i / 3) * 0.5, z + 0.82, [0.7, 0.5, 0.62][(i + k) % 3], 0.16, 0.06, { tone: 0.7, emis: (i + k) % 4 === 0 ? 1.7 : 0, blue: (i + k) % 5 === 0 ? 1 : 0, rough: 0.3, delay: 0.7 + k * 0.03 }); });
  b.sources = [[ax, ay - 9, az]];
  return b;
}

// ───────────────────────── 04.1 Home Lab
function lab({ density }: Ctx) {
  const b = new Builder(95, density), { y } = W.lab;
  const along = (x: number) => Math.min(1, Math.max(0, (x - W.lab.x[0]) / (W.lab.x[5] - W.lab.x[0])));
  // Internet : des points de présence sur une sphère
  const [ix, iy, iz] = LAB.internet, n = b.n(260);
  for (let i = 0; i < n; i++) { const v = 1 - (2 * (i + 0.5)) / n, rr = Math.sqrt(1 - v * v), t = i * 2.399963; b.box(ix + Math.cos(t) * rr * 5, iy + v * 5, iz + Math.sin(t) * rr * 5, 0.26, 0.26, 0.1, { q: euler(-Math.asin(v), Math.PI / 2 - t, 0), tone: 0.5, rough: 0.24, emis: i % 13 === 0 ? 1.9 : 0, delay: 0.05 * b.rand() }); }
  // Contrôle d'accès : la couronne de vérification
  const [ex, ey, ez] = LAB.edge;
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; b.box(ex, ey + Math.sin(a) * 5.7, ez + Math.cos(a) * 5.7, 1.3, i % 4 ? 0.5 : 1, 0.42, { q: euler(-a, 0, 0), tone: i % 4 ? 0.3 : 0.6, rough: 0.28, delay: along(ex) }); }
  // Conteneurs : nervures et portes
  CONTAINERS.forEach(([x, cy, z], k) => {
    for (let i = 0; i < 9; i++) b.box(x - 1.8 + i * 0.45, cy, z + 1.03, 0.16, 1.9, 0.1, { tone: k % 4 === 1 ? 0.4 : 0.26, blue: k % 4 === 1 ? 0.9 : 0, rough: 0.4, delay: along(x) });
    b.box(x + 1.7, cy + 0.72, z + 1.1, 0.22, 0.12, 0.06, { tone: 0.8, emis: 2, delay: along(x) });
  });
  // Services : trois écrans d'application, sans contenu réel
  SERVICES.forEach(([x, sy, z], k) => {
    const o = { delay: Math.min(1, along(x) + 0.05) };
    b.box(x - 1.5, sy + 1, z + 0.16, 0.5, 0.5, 0.05, { tone: 0.4, blue: 1, ...o }); b.box(x + 0.2, sy + 1, z + 0.16, 2.2, 0.16, 0.05, { tone: 0.95, emis: 1.35, ...o });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.box(x - 1.24 + i * 1.24, sy + 0.2 - j * 0.62, z + 0.16, k === 1 ? 1.08 : i === 0 ? 0.6 : 1.1, k === 1 ? 0.46 : 0.14, 0.05, { tone: j === k ? 0.5 : 0.34, blue: i === k && j === k ? 1 : 0, emis: j === 0 ? 1.25 : 0, ...o });
  });
  // Plancher : une seule bande continue sous tout le trajet
  for (const r of b.partition({ x: (W.lab.x[0] + W.lab.x[5]) / 2 + 4, z: W.lab.z, w: 146, d: 22 }, 3.6, 0.1, 0.1)) b.box(r.x, y - 0.12, r.z, r.w, 0.24, r.d, { tone: 0.14, rough: 0.36, delay: Math.min(0.9, along(r.x)) });
  b.sources = [[ix, iy, iz], LAB.nas];
  return b;
}

// ───────────────────────── 04.2 Ansible : mêmes serveurs, deux états
function servers(configured: boolean) {
  return ({ density }: Ctx) => {
    const b = new Builder(121, density), S = SERVER_SCALE, fine = density > 0.75;
    SERVERS.forEach(([x, y, z], s) => {
      b.group([x, y, z], euler(0.5, -0.32, 0), () => {
        const o = (k: number) => ({ keep: true, delay: Math.min(1, k * 0.25 + s * 0.05), tag: TAG.module });
        const add = (px: number, py: number, pz: number, sx: number, sy: number, sz: number, q: Opts) => { const on = configured ? 1 : 0; b.box(px * S, (py + (on ? 0 : 3)) * S, pz * S, sx * S * on, sy * S * on, sz * S * on, q); };
        // 1. Paquets : de petits blocs tous différents
        const nx = fine ? 7 : 5;
        for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) add(-7.4 + i * (6 / (nx - 1)), 0.7, -10.6 + j * 1.5, 0.8, 0.5 + 0.5 * ((i * 3 + j) % 3), 1.2, { ...o(0), tone: [0.3, 0.46, 0.6][(i + j) % 3], rough: 0.3 });
        // 2. Services : des modules identiques, en marche
        for (let i = 0; i < 6; i++) { add(-7.2 + i * 1.5, 1, -3.4, 1.2, 1.4, 2.6, { ...o(1), tone: 0.22, rough: 0.34 }); add(-7.2 + i * 1.5, 1.76, -3.4, 0.7, 0.1, 1.8, { ...o(1), tone: 0.8, emis: 2 }); }
        // 3. Comptes : des cartes en rang
        for (let i = 0; i < 8; i++) add(-7.4 + i * 1.1, 1, 1.4, 0.14, 1.5, 2.4, { ...o(2), tone: 0.5, blue: i % 3 === 0 ? 1 : 0, rough: 0.26 });
        // 4. MariaDB : la base, en disques empilés
        for (let i = 0; i < 4; i++) for (let a = 0; a < 10; a++) { const t = (a / 10) * TAU; add(5 + Math.cos(t) * 1.9, 0.5 + i * 0.62, 0.6 + Math.sin(t) * 1.9, 1.15, 0.44, 0.7, { ...o(3), q: euler(0, -t + Math.PI / 2, 0), tone: 0.66, rough: 0.26, emis: 0 }); }
        for (let i = 0; i < 3; i++) add(5, 0.82 + i * 0.62, 0.6, 3.2, 0.1, 3.2, { ...o(3), tone: 0.8, emis: 1.8 });
      });
    });
    // Le playbook : une seule page, d'où partent les quatre serveurs
    const [px, py, pz] = [W.ansible[0] - 0.4, W.ansible[1] + 0.2, W.ansible[2] - 9];
    for (let l = 0; l < 12; l++) { let u = -3 + [0, 0.5, 1, 1, 0.5, 1, 1, 0.5, 1, 1, 0.5, 1][l]; for (let k = 0; k < 2; k++) { const w = 0.7 + b.rand() * 1.5; b.box(px + u + w / 2, py + 3.4 - l * 0.6, pz + 0.2, w, 0.17, 0.06, { tone: 0.8, emis: k ? 1.1 : 1.7, blue: 0, keep: true, delay: l * 0.02 }); u += w + 0.25; } }
    deck(b, W.ansible[0]);
    b.sources = [[px, py, pz]];
    return b;
  };
}
/** Un sol technique continu sous les projets : la caméra le longe sans jamais le quitter. */
function deck(b: Builder, x: number, tone = 0.14) {
  for (const r of b.partition({ x, z: W.ansible[2] - 6, w: 84, d: 44 }, 5.4, 0.1, 0.1)) b.box(r.x, W.ansible[1] - 11.6, r.z, r.w, 0.3, r.d, { tone, rough: tone > 0.8 ? 0.55 : 0.36, delay: 0.2 + b.rand() * 0.5 });
}

// ───────────────────────── 04.3 Job Board : le public de la soutenance, face aux écrans
function jobboard({ density }: Ctx) {
  const b = new Builder(141, density), [px, py, pz] = W.jobboard;
  for (let r = 0; r < 7; r++) {
    const n = b.n(26 + r * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 1.3, R = 15 + r * 2.1, q = euler(0, a, 0), x = px + 3 + Math.sin(a) * R * 1.2, z = pz - 4 + Math.cos(a) * R;
      b.box(x, py - 10.6 + r * 0.3, z, 1, 0.22, 0.9, { q, tone: 0.97, rough: 0.5, delay: 0.3 + r * 0.05 }); b.box(x + Math.sin(a) * 0.5, py - 10.1 + r * 0.3, z + Math.cos(a) * 0.5, 1, 0.9, 0.12, { q, tone: 0.6, rough: 0.36, delay: 0.32 + r * 0.05 });
    }
  }
  deck(b, px, 0.95);
  b.sources = [[px, py - 11, pz - 6]];
  return b;
}

// ───────────────────────── 04.4 Mémoire : un coffre de notes reliées
function memory({ density }: Ctx) {
  const b = new Builder(131, density), [px, py, pz] = W.memory, hot = new Set(SESSIONS.flat());
  NOTES.forEach(([x, y, z], i) => {
    const a = Math.atan2(x - px, z - pz);
    b.group([x, y, z], euler(0, a * 0.5, 0), () => {
      const h = 1.6 + (i % 4) * 0.24, lit = hot.has(i);
      b.box(0, 0, 0, 1.6, h, 0.09, { tone: lit ? 0.97 : 0.24, rough: 0.34, keep: true, tag: TAG.note });
      for (let l = 0; l < (density > 0.75 ? 5 : 3); l++) { const w = l === 0 ? 0.8 : 0.5 + 0.7 * b.rand(); b.box(-0.62 + w / 2, h / 2 - 0.26 - (l * (h - 0.42)) / 5, 0.066, w, l === 0 ? 0.12 : 0.055, 0.03, { tone: lit ? 0.05 : 0.6, rough: 0.3, blue: lit && l === 0 ? 1 : 0, keep: l < 3, tag: TAG.note }); }
    });
  });
  const g = 7;
  for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) for (let l = 0; l < g; l++) { const [x, y, z] = [i, j, l].map((v) => (v - 3) * 0.54), d = Math.hypot(x, y, z); if (d < 1.85) b.box(px + x, py + y, pz + z, 0.26, 0.26, 0.26, { tone: 0.4, emis: b.rand() < 0.14 ? 2 : 0, rough: 0.24, delay: 0.1 }); }
  deck(b, px);
  b.sources = [[px, py, pz]];
  return b.order((x) => Math.hypot(x.p[0] - px, x.p[1] - py, x.p[2] - pz));
}

// ───────────────────────── 05 Certifications : une façade calme derrière les plaques
function wall({ density }: Ctx) {
  const b = new Builder(171, density), [wx, wy, wz] = W.wall, n = Math.round(74 * Math.sqrt(density));
  for (let i = 0; i < n; i++) {
    const x = -37 + (74 * (i + 0.5)) / n, d = 1.2 + 1.5 * (0.5 + 0.5 * Math.sin(i * 0.42)) + Math.pow(Math.abs(x) / 37, 2) * 5;
    for (let j = 0; j < 6; j++) b.box(wx + x, wy - 16 + j * 6.4, wz - 5.5 + d / 2, (74 / n) * 0.62, 6.34, d, { tone: 0.14 + 0.06 * ((i + j) % 2), rough: 0.36, delay: 0.1 + Math.abs(x) / 60 + 0.1 * b.rand() });
  }
  deck(b, wx);
  b.sources = [[wx, wy - 10, wz - 4]];
  return b;
}

// ───────────────────────── 06 Parcours : les composants montés le long du circuit
function journey({ density }: Ctx) {
  const b = new Builder(161, density), { y, z, x0, x1 } = W.board;
  const near = (x: number, zz: number, m: number) => W.stations.some((s, j) => Math.abs(x - s) < [6.5, 6.5, 9][j] + m && Math.abs(zz - z) < [6, 6, 8.5][j] + m);
  // Rangées ordonnées de composants : on lit un circuit, pas un éparpillement
  for (let i = 0; i < b.n(150); i++) {
    const x = b.r(x0, x1 - 6), zz = z + (b.rand() < 0.5 ? -1 : 1) * b.r(7, 32), n = 3 + Math.floor(b.rand() * 7), alongX = b.rand() < 0.55, big = b.rand() < 0.16;
    if (near(x, zz, 2)) continue;
    const s = big ? 0.9 : 0.36, st = s * 1.7, tone = b.pick([0.12, 0.3, 0.55]);
    for (let k = 0; k < n; k++) b.box(x + (alongX ? k * st : 0), y + s * 0.34, zz + (alongX ? 0 : k * st), alongX ? s : s * 1.8, s * 0.68, alongX ? s * 1.8 : s, { tone, rough: 0.34, emis: b.rand() < 0.04 ? 0.8 : 0 });
  }
  for (let i = 0; i < 34; i++) { const x = b.r(x0 + 4, x1 - 8), zz = z + (b.rand() < 0.5 ? -1 : 1) * b.r(10, 30); if (!near(x, zz, 3)) b.box(x, y + 0.34, zz, 3.2, 0.68, 3.2, { tone: 0.06, rough: 0.4 }); }
  b.sources = [[x0, y - 1, z], [x1, y - 1, z]];
  return b.order((x) => x.p[0]);
}

// ───────────────────────── 07 Signature
/**
 * Les initiales TD, éclatées en profondeur : chaque pièce est posée sur le rayon qui la relie à
 * l'objectif. Elles ne se recomposent que depuis le dernier point de vue du film.
 */
export const MONOGRAM: { x0: number; x1: number; y: number; h: number }[] = [];
{
  const rows = 34, h = 1 / rows;
  for (let r = 0; r < rows; r++) {
    const y = 1 - (r + 0.5) * h, t = 0.2;
    MONOGRAM.push(...(y > 1 - t ? [{ x0: 0, x1: 0.84, y, h }] : [{ x0: 0.3, x1: 0.54, y, h }]));
    // D : fût, puis panse elliptique
    const v = (y - 0.5) / 0.5, out = 0.98 + 0.68 * Math.sqrt(Math.max(0, 1 - v * v)) , vi = (y - 0.5) / 0.3, inn = Math.abs(vi) < 1 ? 1.16 + 0.27 * Math.sqrt(1 - vi * vi) : -1;
    if (inn < 0) MONOGRAM.push({ x0: 0.92, x1: out, y, h }); else MONOGRAM.push({ x0: 0.92, x1: 1.16, y, h }, { x0: inn, x1: out, y, h });
  }
}
export function finalFrame(tall: boolean) {
  const f = tall ? FINAL.tall : FINAL.wide, sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const F = norm(sub(f.look, f.pos)), R = norm(cross(F, [0, 1, 0])), U = cross(R, F);
  // Matrice (droite, haut, arrière) → quaternion
  const m = [R[0], U[0], -F[0], R[1], U[1], -F[1], R[2], U[2], -F[2]], tr = m[0] + m[4] + m[8];
  const s = 0.5 / Math.sqrt(Math.max(1e-6, tr + 1)), q: Quat = [(m[7] - m[5]) * s, (m[2] - m[6]) * s, (m[3] - m[1]) * s, 0.25 / s];
  const point = (x: number, y: number, depth: number): V3 => { const u = (f.origin[0] + x * f.size), v = f.origin[1] + y * f.size, D = f.distance; return [0, 1, 2].map((k) => f.pos[k] + (F[k] * D + R[k] * u + U[k] * v) * depth) as V3; };
  return { point, q, size: f.size };
}
function final(tall: boolean) {
  return ({ density }: Ctx) => {
    const b = new Builder(181, density), { point, q, size } = finalFrame(tall);
    for (const run of MONOGRAM) {
      const L = run.x1 - run.x0, n = Math.max(1, Math.round((L / 0.075) * Math.sqrt(density)));
      for (let i = 0; i < n; i++) {
        const w = L / n, f = 0.74 + Math.pow(b.rand(), 1.4) * 0.72, lit = b.rand() < 0.07;
        b.box(...point(run.x0 + w * (i + 0.5), run.y, f), w * size * f * 0.97, run.h * size * f * 0.9, 1.1 * f, { q, tone: lit ? 0.4 : 0.82, blue: lit ? 1 : 0, rough: 0.3, keep: true, delay: Math.min(1, (run.x0 + w * i) / 1.7 * 0.7 + b.rand() * 0.3) });
      }
    }
    b.sources = [point(0.8, 0, 1)];
    return b;
  };
}

const RECIPES: { id: FormationId; build: (c: Ctx) => Builder; mode?: 'split' | 'hide'; aligned?: boolean; after?: FormationId }[] = [
  { id: 'module', build: module },
  { id: 'epitech', build: epitech },
  { id: 'stage', build: stage },
  { id: 'cloud', build: cloud },
  { id: 'hall', build: hall },
  { id: 'gates', build: gates },
  { id: 'figure', build: figure },
  { id: 'line0', build: lines(0) },
  { id: 'line1', build: lines(1), aligned: true },
  { id: 'line2', build: lines(2), aligned: true },
  { id: 'agent', build: agent },
  { id: 'lab', build: lab },
  { id: 'blank', build: servers(false) },
  { id: 'configured', build: servers(true), aligned: true },
  { id: 'jobboard', build: jobboard },
  { id: 'memory', build: memory },
  { id: 'wall', build: wall },
  { id: 'journey', build: journey },
  { id: 'finalWide', build: final(false) },
  { id: 'finalTall', build: final(true), after: 'journey' },
];
export const FORMATION_IDS = RECIPES.map((r) => r.id);
export const formationIndex = (id: FormationId) => FORMATION_IDS.indexOf(id);

/** `count` pièces instanciées ; `density` règle le détail des scènes, sans toucher aux 3 000 pièces du chiffre clé. */
export function buildFormations(count: number, density = 1): Block[][] {
  const out: Block[][] = [], order: number[][] = [];
  RECIPES.forEach((recipe, i) => {
    const from = recipe.after ? formationIndex(recipe.after) : i - 1, prev = out[from] ?? [];
    const built = recipe.build({ density, count, prev });
    for (const b of built.blocks) if (b.delay < 0) b.delay = 0.5;
    const list = fit(built, count, recipe.mode ?? 'hide');
    if (!prev.length) { out.push(list); order.push(list.map((_, k) => k)); return; }
    // Même recette, autre état : chaque pièce garde son rang, donc sa place
    if (recipe.aligned) { out.push(order[from].map((k) => list[k])); order.push(order[from]); return; }
    const index = new Map(list.map((b, k) => [b, k])), next = match(prev, list, 900 + i);
    out.push(next); order.push(next.map((b) => index.get(b)!));
  });
  return out;
}

/** Texture de données : 4 texels par bloc et par formation. */
export const TEX_COLS = 256;
export function packFormations(formations: Block[][]) {
  const count = formations[0].length, rows = Math.ceil(count / TEX_COLS);
  const width = TEX_COLS * 4, height = rows * formations.length;
  const data = new Float32Array(width * height * 4);
  formations.forEach((list, f) => list.forEach((b, i) => {
    const o = ((f * rows + Math.floor(i / TEX_COLS)) * width + (i % TEX_COLS) * 4) * 4;
    data.set([b.p[0], b.p[1], b.p[2], b.delay, b.s[0], b.s[1], b.s[2], b.emis, b.q[0], b.q[1], b.q[2], b.q[3], b.tone, b.blue, b.rough, b.lift], o);
  }));
  return { data, width, height, rows };
}
