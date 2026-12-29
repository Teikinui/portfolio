/**
 * Le réalisateur. Tout ce qui bouge avec le défilement est une fonction de `state.p` (0 → 100) :
 * une timeline GSAP pour la lumière, une spline pour la caméra, des rampes pour les objets.
 * Rejouer le film à l'envers repasse donc exactement par les mêmes images.
 */
import gsap from 'gsap';
import * as THREE from 'three';
import { at, homelabAt, HOMELAB_STEP, HOMELAB_STEPS } from './chapters';
import { LAB } from './plan';
import { ramp } from './ramp';
import { createTrack, type Key, type Pose } from './track';
import { formationIndex, type FormationId } from './swarm/formations';
import { FINAL, FLOOR, W, type V3 } from './world';

export const state = {
  /** position dans le film, 0 → 100 (lissée) */
  p: 0,
  portrait: false,
  intro: 0,
  /** 2 : les shaders se compilent, rien n'est montré ; 1 : tout est dessiné une fois ; 0 : le film */
  warm: 2,
  /** nombre d'objets déjà fabriqués */
  mounted: 0,
  // Annotation active
  focus: { x: 0, y: 0, z: 0 }, focusOn: 0, focusR: 6,
  carrier: { x: 0, y: 0, z: 0 }, carrierOn: 0,
  // Atmosphère
  horizon: '#0b0e13', zenith: '#050608', glow: '#0a2a66', glowOn: 0.25, glowSize: 0.9, haze: 0.5,
  fog: 0.012,
  env: 0.75, key: 2.4, keyX: 22, keyZ: 34, back: 1, rim: 60, rimX: 0, rimY: 0, rimZ: 0, rimColor: '#0066ff',
  led: 1,
  /** rotation du studio : où tombent les reflets */
  spin: 0,
  floorY: FLOOR.hall, floorOn: 0, floorColor: '#06080b', floorGloss: 0.72,
  bloom: 0.55, vignette: 0.42,
  /** profondeur de champ : intensité, et distance nette en part de la distance au sujet */
  dof: 0,
  /** 0 : encre claire sur fond sombre. 1 : encre sombre sur fond clair. */
  day: 0,
  beam: 0,
};
export type State = typeof state;

// ───────────────────────── Formations
type Step = { id: FormationId; from: number; to: number; arc?: number; stagger?: number; shrink?: number; via?: [number, number, number, number] };
/** Chaque passage a son propre trajet : les pièces suivent un chemin qui existe dans le décor. */
export const STEPS: Step[] = [
  { id: 'module', from: 0, to: 0 },
  { id: 'epitech', from: at('school', -0.66), to: at('school', 0), arc: 2.2, stagger: 1.3, via: [0, -1.5, -30, 0.7] },
  { id: 'stage', from: at('award', -0.9), to: at('award', -0.06), arc: 1.6, stagger: 1.5, via: [0, 6, -80, 0.35] },
  { id: 'cloud', from: at('cloud', -0.86), to: at('cloud', 0.04), arc: 2.4, stagger: 1.6, via: [2, 2, -128, 0.75] },
  { id: 'hall', from: at('systems', -0.88), to: at('systems', -0.06), arc: 1.6, stagger: 1.6, via: [-5, -14, -152, 0.8] },
  { id: 'gates', from: at('security', -0.92), to: at('security', -0.12), arc: 1.2, stagger: 1.4, via: [0, -25, -222, 0.7] },
  { id: 'figure', from: at('figure', -0.8), to: at('figure', 0.02), arc: 2, stagger: 1.5, via: [0, -29, -306, 0.8] },
  { id: 'line0', from: at('automation', -0.9), to: at('automation', 0), arc: 2.4, stagger: 2, via: [-20, -30, -372, 0.45] },
  { id: 'line1', from: at('automation', 0.5), to: at('process', 0.3), arc: 0, stagger: 0.5, shrink: 0 },
  { id: 'line2', from: at('process', 0.5), to: at('process', 0.96), arc: 0, stagger: 0.5, shrink: 0 },
  { id: 'agent', from: at('ai', -0.9), to: at('ai', 0), arc: 1.6, stagger: 1.6, via: [40, -30, -392, 0.75] },
  { id: 'lab', from: at('homelab', -0.86), to: at('homelab', 0.62), arc: 1.4, stagger: 3.4, via: [108, -25, -392, 0.5] },
  { id: 'blank', from: at('ansible', -0.94), to: at('ansible', -0.12), arc: 1.4, stagger: 1.4, via: [272, -30, -396, 0.6] },
  { id: 'configured', from: at('ansible', 0.02), to: at('ansible', 0.88), arc: 0.4, stagger: 2.6, shrink: 0 },
  { id: 'jobboard', from: at('jobboard', -0.92), to: at('jobboard', -0.04), arc: 2, stagger: 1.4, via: [334, -28, -392, 0.4] },
  { id: 'memory', from: at('memoire', -0.92), to: at('memoire', 0), arc: 1.6, stagger: 1.6, via: [424, -18, -392, 0.6] },
  { id: 'wall', from: at('certifications', -0.92), to: at('certifications', -0.02), arc: 1.6, stagger: 1.3, via: [452, -24, -398, 0.35] },
  { id: 'journey', from: at('bts', -0.9), to: at('bts', 0.5), arc: 2.4, stagger: 1.8, via: [530, -35, -392, 0.6] },
  { id: 'finalWide', from: at('contact', -0.94), to: at('contact', 0.24), arc: 2.4, stagger: 1.6, via: [786, -26, -386, 0.55] },
];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const NONE: [number, number, number, number] = [0, 0, 0, 0];
export function formationAt(p: number, portrait = false) {
  let i = 0;
  while (i < STEPS.length - 1 && p >= STEPS[i + 1].from) i++;
  const s = STEPS[i], prev = STEPS[Math.max(0, i - 1)], id = portrait && s.id === 'finalWide' ? 'finalTall' : s.id;
  const mix = i === 0 ? 1 : clamp01((p - s.from) / (s.to - s.from));
  return { from: formationIndex(prev.id), to: formationIndex(id), mix, arc: s.arc ?? 2, stagger: s.stagger ?? 1.6, shrink: s.shrink ?? 0.45, via: s.via ?? NONE };
}

// ───────────────────────── Le module d'ouverture, seul objet que la caméra ne contourne pas : il vient à elle
export const rig = { pos: new THREE.Vector3(), e: new THREE.Euler(), q: new THREE.Quaternion(), s: 1, open: 0, matrix: new THREE.Matrix4() };
const scale3 = new THREE.Vector3(), h1 = at('hero', 1), s0 = at('school', -0.52), s1 = at('school', -0.1);
export function poseRig(p: number, portrait: boolean) {
  const t = ramp([[0, 0], [h1 * 0.6, 0.02], [s0, 1]], p), sway = Math.min(1, p / h1) * 0.12 * (1 - t), mix = THREE.MathUtils.lerp;
  if (portrait) { rig.pos.set(mix(0.2, 0.4, t), mix(4.6, -4.6, t), mix(0, 4, t)); rig.s = mix(0.86, 1.5, t); rig.e.set(mix(0.74, 0, t), mix(-0.42 + sway, 0, t), mix(0.12, 0, t)); }
  else { rig.pos.set(mix(8.7, 0.5, t), mix(0.4, -4.6, t), mix(0, 4, t)); rig.s = mix(0.98, 1.5, t); rig.e.set(mix(0.66, 0, t), mix(-0.5 + sway, 0, t), mix(0.12, 0, t)); }
  rig.open = ramp([[0, 0], [h1 * 0.5, 0], [at('school', -0.7), 1], [s0, 0.55], [s1, 0.55]], p);
  rig.q.setFromEuler(rig.e); rig.matrix.compose(rig.pos, rig.q, scale3.setScalar(rig.s));
}

// ───────────────────────── Caméra
type Shot = { p: number; pos: V3; look: V3; fov: number; roll: number; tall: { look: V3; k: number } };
const shots: Shot[] = [];
/** \`subject\` : centre du sujet en portrait, où le texte passe dessous ; \`k\` : recul. */
const shot = (p: number, pos: V3, look: V3, fov = 37, subject: V3 = look, k = 1, roll = 0) => { shots.push({ p, pos, look, fov, roll, tall: { look: subject, k } }); };
const S = W.stations, bz = W.board.z;

shot(0, [-3, 3.2, 37.5], [-3.4, -0.7, 0], 33, [0.2, 0.2, 0], 1);
shot(h1, [-1.4, 2.8, 33], [-2, -0.9, 0], 34, [0.2, 0, 0], 1);
shot(at('school', -0.62), [0.4, 1.4, 20.5], [0.4, -3.4, -3], 41);
shot(at('school', -0.34), [0.4, -1, 2], [0.2, -0.6, -40], 45);
shot(at('school', 0), [-6.4, -3.3, -10], [-1.4, -1.8, -64], 41, [0, -1.6, -64], 1.32);
shot(at('school', 1), [7, -4.5, -15], [1.4, -1.6, -64], 39, [0, -1.6, -64], 1.4, 0.01);
shot(at('award', -0.62), [11, 7.4, -36], [2, -0.6, -84], 41, [1, -0.6, -84], 1.1);
shot(at('award', -0.28), [7.4, 12.2, -57], [-1.4, 0.4, -95], 41, [0, 0.4, -96], 1.05);
shot(at('award', 0.1), [2.4, 4.6, -73], [-5.6, 0.9, -98], 39, [0, 0.2, -98], 1.12);
shot(at('award', 1), [-1.4, 3, -74.6], [-5.9, 1, -98], 38, [0, 0.4, -98], 1.12);
shot(at('cloud', -0.52), [-9.4, 7.4, -93], [1, 7, -152], 43);
shot(at('cloud', 0), [-8, 11, -110], [-6.6, 5.4, -172], 40, [4, 6, -172], 1.1);
shot(at('cloud', 1), [-1, 13.6, -118], [-5.4, 3.6, -172], 38, [4, 5, -172], 1.12);
shot(at('systems', -0.6), [-3.4, 0, -123], [-1, -20, -166], 44);
shot(at('systems', -0.26), [-0.6, -22, -132], [0, -30.4, -180], 47);
shot(at('systems', 0), [0, -29.4, -143], [-0.5, -30.2, -196], 45, [0, -30.2, -196]);
shot(at('systems', 0.42), [-0.5, -29.1, -170], [0.1, -29.9, -204], 45, [0.4, -29.9, -204]);
shot(at('systems', 0.7), [-1.35, -27.7, -189.6], [-0.4, -29.8, -196.2], 41, [0.4, -29.8, -196.2]);
shot(at('systems', 0.93), [-1.5, -27.1, -191.4], [-0.5, -29.7, -196.1], 40, [0.5, -29.7, -196.1]);
shot(at('security', -0.6), [-0.4, -28.2, -202], [0, -29, -244], 44);
shot(at('security', 0), [-0.4, -28.4, -211.5], [-6.6, -29, -248], 43, [0, -29, -248], 1.05);
shot(at('security', 1), [0.6, -29, -220], [-5.6, -29, -256], 43, [0, -29, -256], 1.05);
shot(at('figure', -0.68), [0, -29, -240], [0, -29, -296], 47);
shot(at('figure', -0.24), [0, -28.8, -270], [0, -27.6, -340], 45, [0, -27.6, -340], 1.37);
shot(at('figure', 0), [-3.8, -30.2, -290], [-0.6, -29.8, -340], 40, [0, -28.4, -340], 1.85);
shot(at('figure', 1), [3.8, -27.9, -294], [0.6, -30.4, -340], 39, [0, -28.8, -340], 1.8);
shot(at('automation', -0.56), [-9, -13, -318], [-3, -36, -374], 41);
shot(at('automation', 0), [-24, -15.4, -347], [-10, -35.4, -392], 38, [-1, -35, -392], 1.06);
shot(at('automation', 1), [-19, -18.4, -351], [-9, -35.4, -392], 37, [0, -35, -392], 1.02);
shot(at('process', 0.1), [-13, -23, -357], [-7, -35, -392], 37, [0, -35, -392], 1.05);
shot(at('process', 1), [5, -26, -361], [0.4, -35, -392], 37, [4, -35, -392], 1.05);
shot(at('ai', -0.5), [36, -20, -352], [46, -25.4, -392], 41);
shot(at('ai', 0), [58, -13.4, -352], [64.6, -19.4, -392], 38, [74, -19, -392], 1.06);
shot(at('ai', 1), [69, -16.4, -355.5], [66.6, -19.6, -392], 38, [74, -19, -392], 1.06);
shot(at('homelab', -0.5), [102, -11.6, -352], [110, -20.4, -392], 41);
{
  // Six arrêts : la caméra ralentit devant chaque nœud, sans jamais s'immobiliser. Les deux tiers de chaque
  // étape servent au trajet : plus court, il filerait trois fois plus vite que le reste du film.
  const reach = [31, 28.5, 31, 27, 31, 26], y = [-15.4, -17, -14.6, -18, -14.6, -16.4], ly = [-18.6, -18.4, -18.6, -20.4, -18.6, -19.2], X = [LAB.internet, LAB.edge, LAB.tunnel, LAB.nas, LAB.docker, LAB.remote];
  for (let i = 0; i < HOMELAB_STEPS; i++) for (const e of [-1, 1]) {
    const c = X[i][0], w = HOMELAB_STEP * 0.17, lx = c - 6.8 + e * 0.7;
    shot(homelabAt(i) + e * w, [lx + (i % 2 ? 3.4 : -3.2) + e * 1.5, y[i] + e * 0.3, W.lab.z + reach[i]], [lx, ly[i], W.lab.z], 37, [c + e * 0.7, ly[i], W.lab.z], 1.06);
  }
}
shot(at('ansible', -0.5), [277, -9.4, -349], [280, -20.4, -392], 40);
shot(at('ansible', 0), [288, -13.6, -353], [293, -20.2, -392], 38, [300, -20, -392], 1.08);
shot(at('ansible', 1), [297.6, -17, -356], [293.4, -20.4, -392], 37, [300, -20, -392], 1.08);
shot(at('jobboard', -0.5), [324, -12.6, -350], [332, -19, -392], 41);
shot(at('jobboard', 0), [349, -15.4, -353.5], [357.6, -18.2, -392], 38, [365, -17.4, -392], 1.42);
shot(at('jobboard', 1), [362, -18.6, -355.6], [358, -18, -392], 37, [365, -17.4, -392], 1.42);
shot(at('memoire', -0.5), [388, -23, -356], [396, -19, -392], 42);
shot(at('memoire', 0), [408, -21, -359], [416.4, -18.2, -392], 40, [424, -18, -392], 1.04);
shot(at('memoire', 1), [424, -14.6, -361], [417.2, -18.2, -392], 40, [424, -18, -392], 1.04);
shot(at('certifications', -0.5), [452, -15, -353], [462, -18.4, -395], 41);
shot(at('certifications', 0), [476, -17.2, -355], [484, -18, -396], 38.6, [484, -18, -396], 0.935);
shot(at('certifications', 1), [491, -19.2, -356.6], [484, -18, -396], 39, [484, -18, -396], 0.9);
shot(at('bts', -0.5), [526, 3, -350], [543, -30, -392], 40);
shot(at('bts', 0), [548, -1, -345], [552.4, -32.6, -391], 38, [560, -31, -392], 1.12);
shot(at('bts', 1), [560, -8.4, -347], [555, -33.4, -391], 38, [562, -32, -392], 1.12);
shot(at('edt', 0), [594, -19.6, -363], [599.6, -32, bz], 37, [S[0], -32.4, bz], 1.02);
shot(at('edt', 0.92), [600.6, -21, -365], [600.2, -32.2, bz], 37, [S[0], -32.4, bz], 1.02);
shot(at('csc', 0.1), [638, -21.4, -365], [642, -32.2, bz], 37, [S[1], -32.4, bz], 1.02);
shot(at('csc', 1), [634, -20, -365.6], [642, -32.2, bz], 37, [S[1], -32.4, bz], 1.02);
shot(at('gouv', 0), [652, -15.4, -362], [658.4, -31.6, bz], 38, [S[2], -32, bz], 1.12);
shot(at('gouv', 1), [661, -18.4, -363], [659.4, -31.8, bz], 38, [S[2], -32, bz], 1.12);
shot(at('paris', -0.46), [704, -9.4, -352], [728, -33, bz], 41);
shot(at('paris', 0), [732, -4.4, -341], [741.4, -31.6, -383], 39, [749, -31, -382], 1.06);
shot(at('paris', 1), [747, -8.4, -343], [743.6, -31.4, -382], 38, [750, -30.4, -380], 1.06);
shot(at('contact', -0.5), [768, -3.4, -338], [796, -26, -391], 41);
shot(at('contact', 0), [788.6, -12.6, -332.4], [842, -18, -402], 40);
shot(100, FINAL.wide.pos, FINAL.wide.look, 38);
shots.sort((a, b) => a.p - b.p);
export const CAMERA: Key[] = shots.map(({ p, pos, look, fov, roll }) => ({ p, pos, look, fov, roll }));
const TALL: Key[] = shots.map(({ p, pos, look, fov, roll, tall: t }) => (p === 100
  ? { p, pos: FINAL.tall.pos, look: FINAL.tall.look, fov, roll }
  : { p, look: t.look, pos: [0, 1, 2].map((i) => t.look[i] + (pos[i] - look[i]) * t.k) as V3, fov, roll }));
const wide = createTrack(CAMERA), tall = createTrack(TALL);
export const cameraAt = (p: number, out: Pose, portrait = false) => (portrait ? tall : wide)(p, out);
export const pose: Pose = { pos: [0, 0, 0], look: [0, 0, 0], fov: 34, roll: 0 };

// ───────────────────────── La requête : le même point de lumière traverse le centre de données, puis le Home Lab
const route: V3[] = [LAB.internet, [LAB.edge[0] - 1, LAB.edge[1], LAB.edge[2]], LAB.edge, [LAB.edge[0] + 6, LAB.edge[1], LAB.edge[2]], [LAB.nas[0] - 12, LAB.edge[1], LAB.nas[2]], [LAB.nas[0] - 4, LAB.nas[1], LAB.nas[2]], [LAB.nas[0], LAB.nas[1], LAB.nas[2] + 5], [LAB.docker[0] - 6, LAB.nas[1], LAB.nas[2] + 3.4], [LAB.docker[0], LAB.docker[1] + 0.4, LAB.docker[2] + 3], [LAB.docker[0], LAB.docker[1] + 8.6, LAB.docker[2] + 3.2], [LAB.docker[0] + 7, LAB.remote[1] + 3, LAB.remote[2]], [LAB.remote[0], LAB.remote[1] + 1, LAB.remote[2] + 0.6]];
const path = new THREE.CatmullRomCurve3(route.map((r) => new THREE.Vector3(...r)), false, 'catmullrom', 0.2);
const lengths = [0, 2, 3, 6, 8, 11].map((i) => i / (route.length - 1));
/** Avancée sur le trajet : un nœud par étape, la vérification à l'entrée du tunnel marque un temps. */
const travel: [number, number][] = [[at('homelab', 0.02), 0], ...Array.from({ length: HOMELAB_STEPS }, (_, i) => { const w = HOMELAB_STEP * 0.26; return [[homelabAt(i) - w, Math.max(0, lengths[i] - 0.012)], [homelabAt(i) + w, lengths[i] + (i < 5 ? 0.012 : 0)]] as [number, number][]; }).flat()];
const spot = new THREE.Vector3();
export function requestAt(p: number, camZ: number) {
  const a = at('systems', -0.2), b = at('figure', -0.12);
  if (p > a && p < b) {
    // Elle précède toujours la caméra : elle descend du nuage, longe l'allée, se présente à chaque porte
    const u = (p - a) / (b - a), { smoothstep, lerp } = THREE.MathUtils, z = camZ - lerp(30, 24, smoothstep(u, 0, 0.3));
    spot.set(Math.sin(z * 0.06) * 0.4, lerp(-31.4, -29, smoothstep(-z, 200, 240)) + (1 - smoothstep(u, 0, 0.18)) * 12, z);
    return { at: spot, on: Math.min(1, u * 9, (1 - u) * 10), axis: 1 };
  }
  const c = at('homelab', 0), d = at('homelab', 1.4);
  if (p > c && p < d) { path.getPointAt(clamp01(ramp(travel, p)), spot); return { at: spot, on: Math.min(1, (p - c) * 3, (d - p) * 3), axis: 0 }; }
  return null;
}
export const REQUEST_PATH = path;

// ───────────────────────── Lumière
type Value = number | string;
type Cues = [number, Value][];
const SCORE: { [K in keyof State]?: Cues } = {
  horizon: [[0, '#0a0d12'], [at('school', -0.6), '#0a0f18'], [at('school', 0), '#04133a'], [at('school', 1), '#03174a'], [at('award', -0.2), '#05080f'], [at('award', 1), '#070c15'], [at('cloud', -0.5), '#1c3249'], [at('cloud', 0), '#41627f'], [at('cloud', 1), '#385a78'], [at('systems', -0.4), '#1b2b3a'], [at('systems', 0), '#0a0f15'], [at('security', 0), '#0b1119'], [at('figure', -0.6), '#2b3a4c'], [at('figure', -0.2), '#e4e9ee'], [at('figure', 1), '#e4e9ee'], [at('automation', -0.4), '#59636f'], [at('automation', 0.1), '#262e38'], [at('process', 1), '#1b232c'], [at('ai', 0), '#070d1a'], [at('ai', 1), '#08101f'], [at('homelab', 0), '#0c1520'], [at('homelab', 1), '#0e1722'], [at('ansible', 0), '#161d26'], [at('ansible', 1), '#1a212a'], [at('jobboard', -0.3), '#c9d1d9'], [at('jobboard', 1), '#c9d1d9'], [at('memoire', -0.3), '#06132c'], [at('memoire', 1), '#061530'], [at('certifications', 0), '#1b232c'], [at('certifications', 1), '#1b232c'], [at('bts', 0), '#0c1826'], [at('edt', 0), '#0a121b'], [at('gouv', 1), '#0c1722'], [at('paris', 0), '#08204a'], [at('paris', 1), '#081c40'], [at('contact', 0), '#080d15'], [100, '#080d15']],
  zenith: [[0, '#040507'], [at('school', 0), '#040916'], [at('school', 1), '#040b1e'], [at('award', 0), '#030406'], [at('cloud', 0), '#0f1d2b'], [at('cloud', 1), '#0d1a27'], [at('systems', 0), '#050608'], [at('figure', -0.6), '#0c1219'], [at('figure', -0.2), '#f3f5f7'], [at('figure', 1), '#f3f5f7'], [at('automation', 0), '#12161c'], [at('ai', 0), '#050608'], [at('homelab', 1), '#05080c'], [at('ansible', 1), '#0b0e12'], [at('jobboard', -0.3), '#eef1f4'], [at('jobboard', 1), '#eef1f4'], [at('memoire', -0.3), '#040810'], [at('certifications', 0), '#090c10'], [at('bts', 0), '#06090f'], [at('paris', 0), '#050d1f'], [at('contact', 0), '#040507'], [100, '#040507']],
  glow: [[0, '#1b3d69'], [at('school', -0.5), '#1a4f9e'], [at('school', 0), '#0055e0'], [at('school', 1), '#0062f5'], [at('award', 0), '#2a5c94'], [at('cloud', 0), '#e4f1fb'], [at('cloud', 1), '#cfe6f8'], [at('systems', 0), '#0b2c63'], [at('figure', -0.5), '#dfeaf4'], [at('figure', 1), '#ffffff'], [at('automation', 0), '#8fb9dc'], [at('ai', 0), '#0a4fd0'], [at('homelab', 0), '#1c4f8f'], [at('ansible', 1), '#35618f'], [at('jobboard', 0), '#ffffff'], [at('memoire', 0), '#0a4fd0'], [at('certifications', 0), '#6f94b6'], [at('bts', 0), '#8fc4f0'], [at('edt', 0), '#123a70'], [at('paris', 0), '#2f7dff'], [at('contact', 0), '#0a3f9e'], [100, '#0a3f9e']],
  glowOn: [[0, 0.62], [at('school', -0.5), 0.45], [at('school', 0.2), 0.9], [at('school', 1), 0.9], [at('award', 0), 0.34], [at('cloud', 0), 0.55], [at('cloud', 1), 0.4], [at('systems', 0), 0.35], [at('figure', -0.5), 0.6], [at('figure', 1), 0.3], [at('automation', 0), 0.22], [at('ai', 0), 0.5], [at('homelab', 0), 0.42], [at('ansible', 0), 0.3], [at('jobboard', 0), 0.3], [at('memoire', 0), 0.55], [at('certifications', 0), 0.3], [at('bts', 0), 0.34], [at('edt', 0), 0.2], [at('gouv', 0), 0.24], [at('paris', 0), 0.7], [at('contact', 0), 0.6], [100, 0.55]],
  haze: [[0, 0.3], [at('school', 0), 0.55], [at('award', 0), 0.35], [at('cloud', 0), 0.25], [at('systems', 0), 0.4], [at('figure', 0), 0], [at('automation', 0), 0.3], [at('ai', 0), 0.45], [at('jobboard', 0), 0], [at('memoire', 0), 0.4], [100, 0.4]],
  fog: [[0, 0.0105], [at('school', -0.4), 0.0105], [at('school', 0), 0.0085], [at('award', 0), 0.012], [at('cloud', 0), 0.0112], [at('cloud', 1), 0.0112], [at('systems', 0), 0.0165], [at('security', 0), 0.0125], [at('figure', 0), 0.0052], [at('figure', 1), 0.0052], [at('automation', 0), 0.0082], [at('process', 1), 0.0082], [at('ai', 0), 0.011], [at('homelab', 0), 0.0108], [at('ansible', 0), 0.0108], [at('certifications', 1), 0.0108], [at('bts', 0), 0.0072], [at('edt', 0), 0.0104], [at('gouv', 1), 0.0104], [at('paris', 0), 0.0082], [at('contact', 0), 0.0036], [100, 0.0032]],
  env: [[0, 0.95], [at('school', -0.8), 0.7], [at('school', -0.4), 0.6], [at('school', 0), 0.66], [at('award', 0), 0.62], [at('cloud', 0), 1.05], [at('cloud', 1), 1], [at('systems', 0), 0.5], [at('systems', 1), 0.68], [at('security', 0), 0.72], [at('figure', -0.2), 0.95], [at('figure', 1), 0.95], [at('automation', -0.45), 0.55], [at('automation', 0), 0.86], [at('ai', 0), 0.72], [at('homelab', 0), 0.84], [at('jobboard', 0), 0.86], [at('memoire', 0), 0.74], [at('certifications', 0), 0.9], [at('bts', 0), 0.84], [at('gouv', 1), 0.84], [at('paris', 0), 0.72], [at('contact', 0), 0.86], [100, 0.86]],
  key: [[0, 3.4], [at('school', -0.7), 1.6], [at('school', 0), 1.9], [at('award', 0), 1.5], [at('cloud', 0), 3.6], [at('systems', 0), 0.35], [at('systems', 0.6), 1.2], [at('security', 0), 1.1], [at('figure', -0.2), 3.4], [at('figure', 1), 3.2], [at('automation', -0.45), 1.2], [at('automation', 0), 3], [at('process', 1), 3], [at('ai', 0), 2.2], [at('homelab', 0), 2.8], [at('ansible', 0), 3], [at('jobboard', 0), 2.7], [at('memoire', 0), 2.2], [at('certifications', 0), 2.7], [at('bts', 0), 4], [at('edt', 0), 3.2], [at('gouv', 1), 3.2], [at('paris', 0), 2.2], [at('contact', 0), 3.4], [100, 3.4]],
  keyX: [[0, -16], [at('school', 0), 22], [at('homelab', 0), 22], [at('certifications', 0), 12], [at('bts', 0), -28], [at('edt', 0), -16], [at('paris', 0), -28], [100, -34]],
  keyZ: [[0, 26], [at('school', 0), 34], [at('certifications', 1), 34], [at('bts', 0), 10], [at('edt', 0), 26], [at('paris', 0), 8], [100, 22]],
  back: [[0, 2.2], [h1, 1.9], [at('school', -0.72), 0.5], [at('school', -0.4), 0.5], [at('school', 0), 1], [at('award', 0), 1.6], [at('cloud', 0), 0.8], [at('systems', 0), 0.25], [at('figure', 0), 0.3], [at('automation', 0), 1.4], [at('ai', 0), 1.8], [at('homelab', 0), 1.6], [at('jobboard', 0), 0.4], [at('memoire', 0), 1.6], [at('bts', 0), 1.4], [at('csc', 1), 1.3], [at('csc', 1.6), 0.05], [at('gouv', 1), 0.05], [at('paris', 0), 1.5], [100, 1.8]],
  spin: [[0, 0], [at('certifications', -0.9), 0], [at('certifications', 0), -4.35], [at('certifications', 1), -4.05], [at('bts', 0), 0]],
  led: [[0, 1], [at('systems', 0), 1.35], [at('security', 0), 1.1], [at('figure', 0), 0.35], [at('automation', 0), 1], [at('jobboard', -0.2), 0.4], [at('jobboard', 1), 0.4], [at('memoire', 0), 1.1], [100, 1.2]],
  rim: [[0, 90], [at('school', -0.86), 26], [at('school', -0.45), 20], [at('school', 0), 130], [at('school', 1), 150], [at('award', 0), 110], [at('cloud', 0), 40], [at('systems', 0), 10], [at('security', 0), 60], [at('figure', 0), 0], [at('automation', 0), 14], [at('ai', 0), 70], [at('homelab', 0), 46], [at('ansible', 0), 60], [at('jobboard', 0), 6], [at('memoire', 0), 70], [at('certifications', 0), 40], [at('bts', 0), 30], [at('gouv', 0), 7], [at('gouv', 1), 7], [at('paris', 0), 90], [at('contact', 0), 60], [100, 54]],
  rimColor: [[0, '#8fc6ff'], [at('school', -0.4), '#5a9dff'], [at('school', 0), '#0a5cff'], [at('school', 1), '#0a5cff'], [at('award', 0), '#9ccaff'], [at('cloud', 0), '#cfe4ff'], [at('security', 0), '#5fa2ff'], [at('automation', 0), '#cfe4ff'], [at('ai', 0), '#2f7dff'], [at('ansible', 0), '#7fb4ff'], [at('jobboard', 0), '#ffffff'], [at('memoire', 0), '#4d94ff'], [at('certifications', 0), '#cfe4ff'], [at('bts', 0), '#a8d8ff'], [at('gouv', 0), '#4d94ff'], [at('contact', 0), '#2f7dff'], [100, '#2f7dff']],
  rimX: [[0, 15], [at('school', 0), 0], [at('school', 1), 0], [at('award', 0), 5], [at('cloud', 0), 22], [at('systems', 0), 0], [at('figure', 1), 0], [at('automation', 0), 22], [at('ai', 0), 82], [at('homelab', 0), 150], [at('homelab', 1), 262], [at('ansible', 0), 312], [at('jobboard', 0), 374], [at('memoire', 0), 436], [at('certifications', 0), 484], [at('bts', 0), 580], [at('edt', 0), 622], [at('csc', 0), 650], [at('gouv', 0), 684], [at('paris', 0), 768], [at('contact', 0), 866], [100, 866]],
  rimY: [[0, 9], [at('school', 0), 1], [at('school', 1), 1], [at('award', 0), 9], [at('cloud', 0), 20], [at('systems', 0), -28], [at('security', 0), -27], [at('automation', 0), -14], [at('ai', 0), -6], [at('homelab', 0), -6], [at('certifications', 0), -4], [at('bts', 0), -8], [at('edt', 0), -22], [at('gouv', 0), -20], [at('paris', 0), -10], [at('contact', 0), -4], [100, -4]],
  rimZ: [[0, -13], [at('school', 0), -71], [at('school', 1), -71], [at('award', 0), -106], [at('cloud', 0), -200], [at('systems', 0), -196], [at('security', 0), -286], [at('figure', 0), -350], [at('automation', 0), -424], [at('ai', 0), -410], [at('homelab', 0), -412], [at('certifications', 0), -406], [at('bts', 0), -424], [at('edt', 0), -414], [at('paris', 0), -420], [at('contact', 0), -412], [100, -412]],
  floorY: [[0, FLOOR.hall], [at('cloud', 0.5), FLOOR.hall], [at('cloud', 0.5) + 0.01, FLOOR.dc], [at('figure', -0.5), FLOOR.dc], [at('figure', -0.5) + 0.01, FLOOR.figure]],
  floorOn: [[0, 0], [at('school', -0.5), 0], [at('school', -0.1), 1], [at('award', 1), 1], [at('cloud', -0.4), 0], [at('systems', -0.4), 0], [at('systems', -0.1), 1], [at('security', 1), 1], [at('figure', -0.5), 0], [at('figure', -0.4), 0], [at('figure', 0), 1], [at('process', 1), 1], [at('ai', -0.4), 0]],
  floorColor: [[0, '#04060a'], [at('figure', -0.5), '#04060a'], [at('figure', -0.4), '#e3e8ed'], [at('figure', 1), '#e3e8ed'], [at('automation', 0), '#1a2028'], [at('process', 1), '#141a21']],
  floorGloss: [[0, 0.66], [at('systems', 0), 0.62], [at('figure', -0.4), 0.9], [at('figure', 1), 0.88], [at('automation', 0), 0.74]],
  bloom: [[0, 0.55], [at('school', 0), 0.75], [at('award', 0), 0.6], [at('cloud', 0), 0.32], [at('systems', 0), 0.7], [at('figure', -0.2), 0.12], [at('figure', 1), 0.12], [at('automation', 0), 0.42], [at('ai', 0), 0.72], [at('homelab', 0), 0.6], [at('ansible', 1), 0.6], [at('jobboard', -0.2), 0.1], [at('jobboard', 1), 0.1], [at('memoire', 0), 0.7], [at('certifications', 0), 0.4], [at('bts', 0), 0.6], [at('paris', 0), 0.75], [100, 0.7]],
  vignette: [[0, 0.44], [at('cloud', 0), 0.34], [at('systems', 0), 0.5], [at('figure', -0.2), 0.1], [at('figure', 1), 0.12], [at('automation', 0), 0.36], [at('ansible', 1), 0.44], [at('jobboard', -0.2), 0.12], [at('jobboard', 1), 0.12], [at('memoire', 0), 0.44], [100, 0.46]],
  dof: [[0, 0.8], [at('school', -0.4), 0.7], [at('school', 0), 0], [at('award', -0.2), 0], [at('award', 0), 0.8], [at('award', 1), 0.8], [at('cloud', 0), 0], [at('systems', 0.5), 0], [at('systems', 0.75), 1], [at('systems', 1), 1], [at('security', 0), 0], [at('process', 0), 0.3], [at('ai', 0), 0.5], [at('homelab', 0), 0.35], [at('ansible', 0), 0.5], [at('jobboard', 0), 0.3], [at('memoire', 0), 0.7], [at('certifications', 0), 0.4], [at('bts', 0), 0.2], [at('edt', 0), 0.8], [at('gouv', 1), 0.8], [at('paris', 0), 0.35], [100, 0]],
  day: [[0, 0], [at('figure', -0.36), 0], [at('figure', -0.26), 1], [at('automation', -0.5), 1], [at('automation', -0.4), 0], [at('jobboard', -0.6), 0], [at('jobboard', -0.5), 1], [at('memoire', -0.78), 1], [at('memoire', -0.7), 0]],
  beam: [[0, 0], [at('award', -0.4), 0], [at('award', 0), 1], [at('award', 1), 1], [at('cloud', -0.5), 0], [at('paris', -0.5), 0], [at('paris', 0), 1.5], [at('paris', 1), 1.5], [at('contact', -0.4), 0]],
};

export function buildTimeline() {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.fromTo(state, { p: 0 }, { p: 100, duration: 100 }, 0);
  for (const [prop, keys] of Object.entries(SCORE) as [keyof State, Cues][]) {
    for (let i = 1; i < keys.length; i++) {
      const [a, va] = keys[i - 1], [b, vb] = keys[i];
      if (va === vb) continue;
      tl.fromTo(state, { [prop]: va }, { [prop]: vb, duration: b - a, ease: 'sine.inOut', immediateRender: false }, a);
    }
    (state as Record<string, unknown>)[prop] = keys[0][1];
  }
  tl.set({}, {}, 100);
  return tl;
}
