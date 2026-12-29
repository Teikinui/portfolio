/** Plan de masse : les emplacements partagés par la matière instanciée, les objets usinés, les lignes et les annotations. */
import { W, type V3 } from './world';

const TAU = Math.PI * 2;

// ───────── Cloud : des zones distinctes, reliées entre elles
export const ZONES = {
  region: { c: [3, 4, -176] as V3, r: 10 },
  learn: { c: [18, -8, -160] as V3, r: 5 },
  edge: { c: [-5, 17, -163] as V3, r: 5 },
  local: { c: [-6, -10, -152] as V3, r: 5 },
  entra: { c: [16, 16, -170] as V3, r: 5 },
  intune: { c: [27, 3, -178] as V3, r: 6 },
  iam: { c: [5, 23, -198] as V3, r: 6 },
};
export type ZoneId = keyof typeof ZONES;

// ───────── Sécurité : quatre portes en enfilade
export const GATES = 4;
export const gateZ = (i: number) => W.gates.z0 + ((W.gates.z1 - W.gates.z0) * i) / (GATES - 1);

// ───────── Automatisation : quatre lignes, trois portiques
export const LANES = [-10.5, -3.5, 3.5, 10.5].map((z) => W.line[2] + z);
export const GANTRY_X = [-13, 0, 13].map((x) => W.line[0] + x);
export const SLOT = 6.5;
export const SLOTS = 8;

// ───────── IA
export const TOOLS: V3[] = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * TAU + 0.35;
  return [W.agent[0] + Math.sin(a) * 13.5, W.agent[1] + [2.4, -1.6, 3.6, 0.2, 4.4, -2.2][i], W.agent[2] + Math.cos(a) * 11] as V3;
});

// ───────── Home Lab
const [l0, l1, l2, l3, l4, l5] = W.lab.x, ly = W.lab.y, lz = W.lab.z;
export const LAB = {
  internet: [l0, ly + 8, lz] as V3,
  edge: [l1, ly + 8, lz] as V3,
  tunnel: [l2, ly + 8, lz] as V3,
  nas: [l3, ly + 5, lz] as V3,
  docker: [l4, ly + 5, lz - 2] as V3,
  remote: [l5, ly + 6, lz + 4] as V3,
};
/** Conteneurs empilés à côté du NAS. */
export const CONTAINERS: V3[] = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(r === 2 && c === 2)) CONTAINERS.push([l4 - 4.6 + c * 4.6, ly + 1.7 + r * 2.5, lz - 2 + (r % 2) * 0.3]);
/** Services : ce que l'utilisateur voit au bout du trajet. */
export const SERVICES: V3[] = [[l4 - 5.4, ly + 12.6, lz + 1], [l4, ly + 13.6, lz], [l4 + 5.4, ly + 12.6, lz + 1]];

// ───────── Projets
export const SERVERS: V3[] = [[-7.6, 5.2, -3], [7, 5.2, -3], [-7.6, -5, 2], [7, -5, 2]].map(([x, y, z]) => [W.ansible[0] + x, W.ansible[1] + y, W.ansible[2] + z] as V3);
export const SERVER_SCALE = 0.58;

export const NOTES: V3[] = [];
{
  const n = 96;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = i * 2.399963, y = (1 - 2 * t) * 0.74, rr = Math.sqrt(1 - y * y), R = 9.4 + 3.6 * Math.abs(Math.sin(i * 1.7));
    NOTES.push([W.memory[0] + Math.cos(a) * rr * R * 1.32, W.memory[1] + y * R, W.memory[2] + Math.sin(a) * rr * R * 0.9]);
  }
}
/** Trois sessions de travail : chacune relit ses propres notes. */
export const SESSIONS = [[7, 19, 28, 41, 53, 66], [12, 33, 41, 58, 71, 80], [4, 19, 46, 62, 74, 88]];

export const PLAQUES: V3[] = [-15.6, -7.8, 0, 7.8, 15.6].map((x, i) => [W.wall[0] + x, W.wall[1] + [0.6, -0.6, 0.9, -0.4, 0.5][i], W.wall[2]] as V3);
export const PLAQUE = { w: 6.2, h: 9.4 };
