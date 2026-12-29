/** Tous les tracés : fibres, câbles, pistes et liaisons. Chacun relie deux éléments réels de la scène. */
import * as THREE from 'three';
import paris from '../data/paris.json';
import strata from '../data/strata.json';
import { REQUEST_PATH } from '../director';
import { coast, ISLAND_SCALE, PAPEETE, ringsOf, stratumY, toHome } from '../island';
import { GATES, gateZ, LAB, LANES, NOTES, SERVERS, SESSIONS, SLOT, TOOLS, ZONES } from '../plan';
import { TUNNEL } from '../sets/cloud';
import { AWARD_Y, LOGO_Y } from '../swarm/formations';
import { rng } from '../swarm/random';
import { W, type V3 } from '../world';
import { arc, curve, trace, v, type Line } from './ribbon';

const TAU = Math.PI * 2;

/** L'île à l'ouverture : ses courbes de niveau, et le récif qui l'entoure. */
export function homeLines(): Line[] {
  const out: Line[] = [], n = strata.strata.length, up = (r: { x: number; z: number }[], y: number) => r.map((p) => v(toHome(p.x, y, p.z)));
  for (let k = 0; k < n - 1; k++) for (const poly of ringsOf(k)) for (const ring of poly) {
    const loop = [...ring, ring[0]].map(([x, z]) => ({ x, z }));
    out.push({ pts: up(loop, stratumY(k + 1) + 0.03), w: k ? 0.02 : 0.045, hue: Math.min(1, 0.15 + k / n), delay: 0.2 + (k / n) * 0.6 });
  }
  // Le récif : un trait interrompu par ses passes
  const c = coast(0.5), reef = c.map((p, i) => ({ x: p.x + p.nx * (1.5 + Math.sin(i * 0.23) * 0.3), z: p.z + p.nz * (1.5 + Math.sin(i * 0.23) * 0.3) }));
  for (let i = 0; i < reef.length - 12; i += 17) out.push({ pts: up(reef.slice(i, i + 14), 0.02), w: 0.028, hue: 0.1, delay: 0.1 + (i / reef.length) * 0.4 });
  return out;
}
/** De Papeete à l'école : les lignes s'élèvent de la ville et rejoignent chacune une lettre. */
export function voyageLines(): Line[] {
  const r = rng(3), out: Line[] = [], near = coast(0.3).filter((p) => Math.hypot(p.x - PAPEETE.x, p.z - PAPEETE.z) < 4);
  for (let i = 0; i < 40; i++) {
    const s = near[Math.floor(r() * near.length)], a = toHome(s.x - s.nx * 0.6, stratumY(1), s.z - s.nz * 0.6), x = -21 + (42 * i) / 39, y = LOGO_Y + (r() - 0.5) * 7;
    out.push({ pts: curve([v(a), v([a[0] + (r() - 0.5), a[1] + 3 + r() * 2.4, a[2] - 4]), v([a[0] * 0.6 + x * 0.14, -2.6 + r() * 2.4, -20]), v([x * 0.72, y * 0.4 - 1.4, -44]), v([x, y, W.epitech[2] - 1.6])], 64), w: 0.03, hue: r(), delay: r() * 0.35 });
  }
  return out;
}

/** Du podium vers les zones : ce qui est appris ici devient une architecture. */
export function trunkLines(): Line[] {
  const r = rng(5), out: Line[] = [], zones = Object.values(ZONES), [sx, sy, sz] = W.stage;
  for (let i = 0; i < 42; i++) {
    const z = zones[i % zones.length], a = r() * TAU, end: V3 = [z.c[0] + (r() - 0.5) * z.r, z.c[1] + 0.2, z.c[2] + z.r * 0.8];
    out.push({ pts: curve([v([sx + Math.cos(a) * 5, sy + 0.4, sz + Math.sin(a) * 5]), v([Math.cos(a) * 8, sy + AWARD_Y - 4 + r() * 6, sz - 10]), v([end[0] * 0.4 + (r() - 0.5) * 8, 2 + r() * 8, sz - 32]), v([end[0], end[1] + (r() - 0.5) * 3, end[2] + 12]), v(end)], 60), w: 0.026, hue: r(), delay: 0.1 + r() * 0.5 });
  }
  return out;
}
/** Les zones s'appellent entre elles ; le tunnel et l'annuaire sont des passages obligés. */
export function zoneLines(): Line[] {
  const Z = ZONES, out: Line[] = [], link = (a: V3, b: V3, n: number, lift: number, delay: number, hue: number) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.62; out.push({ pts: arc([a[0] + o, a[1] + 1, a[2] + o], [b[0] - o, b[1] + 1, b[2] + o], lift + i * 0.9, 44), w: 0.045, hue: hue + (i % 2) * 0.3, delay }); } };
  link(Z.region.c, Z.entra.c, 4, 4, 0.1, 0.4); link(Z.region.c, Z.intune.c, 4, 5, 0.2, 0.3); link(Z.edge.c, Z.region.c, 5, 3, 0.05, 0.6); link(Z.iam.c, Z.edge.c, 3, 4, 0.3, 0.5); link(Z.iam.c, Z.entra.c, 3, 4, 0.35, 0.5); link(Z.learn.c, Z.region.c, 3, 6, 0.4, 0.2); link(Z.entra.c, Z.intune.c, 4, 5, 0.45, 0.6);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, q = i === 0 ? 0 : 0.5; out.push({ pts: curve(TUNNEL.map((p) => v([p[0] + Math.cos(a) * q, p[1], p[2] + Math.sin(a) * q])), 50), w: 0.05, hue: 0.75, delay: 0.1 + i * 0.05 }); }
  return out;
}
/** De la zone locale vers la salle : la fibre plonge dans le chemin de câbles. */
export function descentLines(): Line[] {
  const r = rng(8), { y, z0, z1 } = W.hall, out: Line[] = [], from = ZONES.local.c;
  for (let i = 0; i < 22; i++) {
    const x = (i % 11 - 5) * 0.24;
    out.push({ pts: curve([v([from[0] + x, from[1] - 1.4, from[2]]), v([from[0] * 0.7 + x, from[1] - 7, from[2] + 7]), v([x, y + 14, z0 + 6]), v([x, y + 9.2, z0 - 2]), v([x, y + 9.2, z1])], 80), w: 0.028, hue: r(), delay: r() * 0.4 });
  }
  for (const x of [-2.1, 2.1]) out.push({ pts: trace([[x, y + 0.05, z0 + 6], [x, y + 0.05, z1 - 34]], 60), w: 0.035, hue: 0.8, delay: 0.3 });
  return out;
}
/** Les demandes d'accès : une partie s'arrête à une porte, les autres passent. */
export function gateLines(): Line[] {
  const r = rng(13), out: Line[] = [], x0 = W.gates.x, y0 = W.gates.y;
  for (let i = 0; i < 70; i++) {
    const a = r() * TAU, d = 0.6 + r() * 3.6, refused = r() < 0.4, g = Math.floor(r() * GATES), zEnd = refused ? gateZ(g) + 0.7 : gateZ(GATES - 1) - 30;
    const p: V3 = [x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, 0], k = 0.5 + r() * 0.4;
    out.push({ pts: curve([v([x0 + Math.cos(a) * 1.9 * k, y0 + Math.sin(a) * 2.2 * k - 0.6, W.gates.z0 + 44]), v([p[0] * 0.8, y0 + (p[1] - y0) * 0.8, W.gates.z0 + 14]), v([p[0], p[1], W.gates.z0 + 2]), v([p[0], p[1], zEnd])], 56), w: refused ? 0.02 : 0.03, hue: refused ? 0.05 : 0.75, delay: r() * 0.6, stop: refused ? 0.999 : 2 });
  }
  return out;
}
/** Les ordres courent le long de chaque ligne, puis rejoignent le noyau de l'agent. */
export function lineLines(): Line[] {
  const out: Line[] = [], y = W.line[1];
  LANES.forEach((z, k) => { for (const s of [-1, 1]) out.push({ pts: trace([[W.line[0] - 31, y + 0.12, z + s * 2.9], [W.line[0] + 31, y + 0.12, z + s * 2.9]], 40), w: 0.05, hue: k % 2 ? 0.8 : 0.35, delay: k * 0.12 }); });
  return out;
}
export function agentLines(): Line[] {
  const c = W.agent, r = rng(17), out: Line[] = [];
  const toward = (p: V3, R: number): V3 => { const d = v(p).sub(v(c)).normalize().multiplyScalar(R).add(v(c)); return [d.x, d.y, d.z]; };
  LANES.forEach((z, k) => { for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 0.7; out.push({ pts: curve([v([W.line[0] + 26 + SLOT, W.line[1] + 2.2, z + o]), v([W.line[0] + 44, W.line[1] + 3, z * 0.4 + c[2] * 0.6 + o]), v([c[0] - 14, c[1] - 11, c[2] + (k - 1.5) * 2 + o * 0.5]), v([c[0] - 3 + o, c[1] - 8, c[2] + (k - 1.5)])], 50), w: 0.034, hue: 0.4 + r() * 0.5, delay: k * 0.06 }); } });
  TOOLS.forEach((t, k) => { for (let i = 0; i < 5; i++) {
    const a = toward(t, 3), b = toward(t, 13), m = v(a).lerp(v(b), 0.5).add(new THREE.Vector3((r() - 0.5) * 3, 2.4 - i * 1.2, (r() - 0.5) * 3));
    out.push({ pts: curve(i % 2 ? [v(b), m, v(a)] : [v(a), m, v(b)], 34), w: 0.036, hue: i % 2 ? 0.2 : 0.9, delay: 0.35 + k * 0.06 });
  } });
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; for (let i = 0; i < 2; i++) out.push({ pts: curve([v([c[0] + Math.sin(a) * 7.2, c[1] - 5.6, c[2] + Math.cos(a) * 7.2]), v([c[0] + Math.sin(a) * 5, c[1] - 3.6 + i, c[2] + Math.cos(a) * 5]), v([c[0] + Math.sin(a) * 1.4, c[1] - 1.4, c[2] + Math.cos(a) * 1.4])], 18), w: 0.024, hue: 0.45, delay: 0.3 + k * 0.03 }); }
  return out;
}
/** Le trajet complet de la requête, et le brin de retour de l'accès distant. */
export function labLines(): Line[] {
  const pts = REQUEST_PATH.getSpacedPoints(220), out: Line[] = [], [ix, iy, iz] = LAB.internet, r = rng(23);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, q = i ? 0.34 : 0; out.push({ pts: pts.map((p) => new THREE.Vector3(p.x, p.y + Math.cos(a) * q, p.z + Math.sin(a) * q)), w: i ? 0.03 : 0.07, hue: i ? 0.35 : 0.8, delay: 0 }); }
  // Le reste du monde, qui converge sur le contrôle d'accès
  for (let i = 0; i < 16; i++) { const a = r() * TAU, b = r() * 2 - 1, q = Math.sqrt(1 - b * b), s: V3 = [ix + Math.cos(a) * q * 5, iy + b * 5, iz + Math.sin(a) * q * 5], refused = i % 3 === 0; out.push({ pts: curve([v(s), v([ix + 9, iy + b * 4, iz + Math.sin(a) * 3]), v([LAB.edge[0] - (refused ? 1.6 : 0.4), iy + b * 2.4, iz + Math.sin(a) * 2])], 30), w: 0.022, hue: refused ? 0.05 : 0.6, delay: 0.02, stop: refused ? 0.999 : 2 }); }
  return out;
}
/** Les liaisons entre deux décors : la lumière part d'un objet et désigne le suivant. */
function bundle(a: V3, b: V3, lift: number, n: number, seed: number, spread = 1.4): Line[] {
  const r = rng(seed), mid = (u: number, y: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + y, a[2] + (b[2] - a[2]) * u + Math.sin(u * TAU) * 3];
  return Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, q: V3 = [0, Math.cos(t) * spread * (0.4 + r() * 0.6), Math.sin(t) * spread]; const add = (p: V3, k: number): V3 => [p[0], p[1] + q[1] * k, p[2] + q[2] * k]; return { pts: curve([v(add(a, 0.3)), v(add(mid(0.3, lift), 1)), v(add(mid(0.7, lift * 0.6), 1)), v(add(b, 0.3))], 60), w: 0.03 + r() * 0.02, hue: 0.3 + r() * 0.6, delay: r() * 0.15 }; });
}
export const towardLab = () => bundle([W.agent[0] + 8, W.agent[1] - 8, W.agent[2]], [LAB.internet[0] - 1, LAB.internet[1] - 7.4, LAB.internet[2]], -3.4, 14, 61);
export const towardServers = () => bundle([LAB.remote[0] + 1, LAB.remote[1] - 1, LAB.remote[2]], [W.ansible[0], W.ansible[1], W.ansible[2] - 8.6], 5, 14, 67);
export function serverLines(): Line[] {
  const [x, y, z] = W.ansible, r = rng(31), out: Line[] = [];
  SERVERS.forEach((s, k) => { for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.62;
    out.push({ pts: curve([v([x + Math.sign(s[0] - x) * 4.2, y + o * 1.2, z - 8.6]), v([x + (s[0] - x) * 0.7, y + (s[1] - y) * 0.4 + o, z - 4]), v([s[0] - Math.sign(s[0] - x) * 2 + o * 0.5, s[1] + 3 + o * 0.3, s[2] - 3]), v([s[0] + o, s[1] + 0.8, s[2] - 0.6])], 40), w: 0.04, hue: i % 2 ? 0.9 : 0.35, delay: k * 0.05 + r() * 0.1 });
  } });
  return out;
}
export function graphLines(): Line[] {
  const r = rng(37), out: Line[] = [], c = W.memory;
  NOTES.forEach((a, i) => {
    const near = NOTES.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j]).filter(([, j]) => j > i).sort((m, n) => m[0] - n[0]).slice(0, 2);
    for (const [d, j] of near) if (d < 9) out.push({ pts: arc(a, NOTES[j], 0.5, 12), w: 0.022, hue: r() * 0.7, delay: r() });
    if (i % 6 === 0) out.push({ pts: curve([v(a), v(a).lerp(v(c), 0.6), v(c)], 18), w: 0.014, hue: 0.4, delay: r() });
  });
  return out;
}
/** Une session : les notes relues, dans l'ordre, jusqu'au noyau. */
export const sessionLines = (k: number): Line[] => {
  const c = v(W.memory), ids = SESSIONS[k];
  return ids.flatMap((j, i) => {
    const a = v(NOTES[j]), n = v(NOTES[ids[(i + 1) % ids.length]]), mid = a.clone().lerp(c, 0.5);
    const strands: Line[] = [0, 1, 2].map((q) => ({ pts: curve([a, mid.clone().add(new THREE.Vector3((q - 1) * 1.1, 1.2 - q * 0.7, 0)), c], 28), w: 0.05, hue: q === 1 ? 0.1 : 0.85, delay: (i / ids.length) * 0.7 }));
    if (i < ids.length - 1) strands.push({ pts: curve([a, a.clone().lerp(n, 0.5).add(new THREE.Vector3(0, 1.6, 0.6)), n], 26), w: 0.075, hue: 0.7, delay: (i / ids.length) * 0.7 });
    return strands;
  });
};

// ───────────────────────── Tahiti → circuit → réseau
/** Les arêtes des strates ; chaque contour se contraint ensuite à la grille d'un circuit imprimé. */
export function contourLines(): Line[] {
  const g = 1.15, out: Line[] = [], n = strata.strata.length;
  strata.strata.forEach((s, k) => {
    const y = W.island[1] + stratumY(k + 1) + 0.03;
    (s.polys as number[][][]).forEach((poly, q) => poly.forEach((ring, h) => {
      const pts: THREE.Vector3[] = [], alt: THREE.Vector3[] = [];
      for (let i = 0; i <= ring.length; i += 2) {
        const j = i % ring.length, x = W.island[0] + (ring[j] / 20 - strata.n / 2) * ISLAND_SCALE, z = W.island[2] + (ring[j + 1] / 20 - strata.m / 2) * ISLAND_SCALE;
        pts.push(new THREE.Vector3(x, y, z)); alt.push(new THREE.Vector3(Math.round(x / g) * g, y, Math.round(z / g) * g));
      }
      out.push({ pts, alt, w: k === 0 ? 0.075 : 0.042, hue: Math.min(1, 0.1 + k / n), delay: (k / n) * 0.8, seed: (k * 0.37 + q * 0.21 + h * 0.13) % 1 });
    }));
  });
  return out;
}
export function traceLines(): Line[] {
  const r = rng(41), { y, z, x0 } = W.board, out: Line[] = [], e = W.paris[0] - 33, n = 60;
  for (let i = 0; i < n; i++) {
    const lane = (i - (n - 1) / 2) * 0.94, start = x0 - 8 + Math.abs(lane) * -0.28 + r() * 2, pts: V3[] = [[start - 6 - r() * 8, y + 0.12, z + lane * 0.72], [start, y + 0.12, z + lane * 0.72]];
    let x = start, l = lane * 0.72;
    // Chaque poste attire une partie des pistes ; les autres le contournent
    W.stations.forEach((s, k) => {
      const half = [5.6, 5.8, 8.6][k] + 0.6, inside = Math.abs(lane) < half * 0.94, target = inside ? lane * 0.9 : Math.sign(lane) * (half + 1.6 + (Math.abs(lane) - half) * 0.82), bend = Math.abs(target - l), at = s - half - 2.5 - bend - r() * 2.4;
      if (at > x + 0.5) { pts.push([at, y + 0.12, z + l], [at + bend, y + 0.12, z + target]); x = at + bend; l = target; }
    });
    const end = lane * 0.62, bend = Math.abs(end - l);
    pts.push([e - 14 - bend - r() * 4, y + 0.12, z + l], [e - 13, y + 0.12, z + end], [e, y + 0.12, z + end]);
    out.push({ pts: trace(pts, 9), w: 0.045, hue: r(), delay: 0 });
  }
  return out;
}
/** 15 700 km : les pistes quittent la carte et retombent sur Paris. */
export function worldLines(): Line[] {
  const r = rng(43), out: Line[] = [], [px, py, pz] = W.paris, s = W.mapScale, [cx, cy] = [paris.campus[0] * s, paris.campus[1] * s];
  for (let i = 0; i < 26; i++) {
    const x = 684 + r() * 18, z = W.board.z + (r() - 0.5) * 34, t = r(), end: V3 = i % 2 ? [px + cx + (r() - 0.5) * 3, py + 0.9, pz + cy + (r() - 0.5) * 3] : [px + (r() - 0.5) * 34, py + 0.2, pz + (r() - 0.5) * 34];
    out.push({ pts: arc([x, W.board.y + 0.4, z], end, 9 + t * 12, 50), w: 0.045, hue: r(), delay: r() * 0.6 });
  }
  return out;
}
export function mapLines(): Line[] {
  const s = W.mapScale, [px, py, pz] = W.paris, r = rng(51), out: Line[] = [];
  for (const l of paris.lines) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < l.pts.length; i += 2) pts.push(new THREE.Vector3(px + l.pts[i] * s, py + 0.08, pz + l.pts[i + 1] * s));
    // La Seine en faisceau, le périphérique en double trait, les grands axes en simple
    if (l.k === 's') for (let q = -2; q <= 2; q++) out.push({ pts: pts.map((p) => p.clone().add(new THREE.Vector3(q * 0.12, 0, q * 0.12))), w: 0.075, hue: 0.9, delay: 0.1 });
    else out.push({ pts, w: l.k === 'p' ? 0.085 : 0.045, hue: l.k === 'p' ? 0.55 : 0.2 + r() * 0.2, delay: l.k === 'p' ? 0.25 : 0.3 + r() * 0.5 });
  }
  return out;
}
/** De Paris vers la suite : les axes de la carte se redressent et portent les initiales. */
export function finalLines(): Line[] {
  const r = rng(47), out: Line[] = [], [px, py, pz] = W.paris;
  for (let i = 0; i < 34; i++) {
    const a = -0.7 + r() * 1.4, s: V3 = [px + Math.cos(a) * 33, py + 0.2, pz + Math.sin(a) * 33];
    out.push({ pts: curve([v(s), v([s[0] + 22, s[1] + r() * 2, s[2] - 4]), v([842 + r() * 30, -34 + r() * 8, -404 + (r() - 0.5) * 30]), v([900 + r() * 40, -30 + r() * 26, -440 + (r() - 0.5) * 60])], 60), w: 0.05, hue: r(), delay: r() * 0.6 });
  }
  return out;
}
