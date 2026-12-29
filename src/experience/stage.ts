/** Mise en place : où se trouve chaque objet, quand il s'assemble, comment il bouge. */
import type * as THREE from 'three';
import { at } from './chapters';
import { state } from './director';
import type { Keys } from './ramp';
import { ramp } from './ramp';
import { LAB_ORIGIN } from './sets/homelab';
import { AWARD_Y, LOGO_Y } from './swarm/formations';
import type { ModelId } from './sets';
import { FLOOR, W, type V3 } from './world';
import { ZONES } from './plan';

export type Cue = {
  at: V3;
  range: [number, number];
  /** seconde apparition du même objet */
  again?: [number, number];
  /** assemblage, 0 → 1 */
  k: Keys;
  /** assemblage piloté autrement ; null : suivre `k` */
  live?: (p: number) => number | null;
  /** second mouvement : ouverture, extraction */
  open?: Keys;
  glow?: Keys;
  /** hauteur du plan de réflexion */
  mirror?: number;
  shadow?: boolean;
  print?: 'medal' | 'plaques';
  /** montée en vague d'une rangée : z de départ, z d'arrivée, étalement */
  wave?: V3;
  tilt?: V3;
  move?: (root: THREE.Group, p: number, t: number) => void;
};
const still = typeof location !== 'undefined' && new URLSearchParams(location.search).has('still');
const span = (a: number, b: number): Keys => [[a, 0], [b, 1]];
const hallRange: [number, number] = [at('systems', -0.75), at('figure', -0.5)];
const spin = (i: number) => (root: THREE.Group, p: number, t: number) => { const a = (still ? 0 : t * 0.12) + p * 0.35; root.rotation.set([0.5, 1.2, -0.4][i] + a * [1, -0.7, 0.5][i], a * [0.4, 0.9, -1.1][i], [0.2, -0.5, 0.9][i]); };
/** Le serveur sort de sa baie, présente ses composants, puis reprend sa place. */
const drawer: Keys = [[at('systems', 0.34), 0], [at('systems', 0.66), 1], [at('systems', 1.08), 1], [at('security', -0.62), 0]];

export const STAGE: Record<ModelId, Cue> = {
  // La même île sert deux fois : l'ouverture, puis le parcours
  island: {
    at: W.island, range: [0, at('school', 0.02)], again: [at('certifications', 1), at('csc', 0)],
    k: span(at('bts', -0.9), at('bts', 0.16)), live: (p) => (p > at('school', 1) ? null : state.warm ? 1 : state.intro),
    open: [[at('bts', 0.94), 0], [at('edt', 0), 1]],
    move: (r, p) => { const home = p <= at('school', 1), { at: o, s, r: a } = W.home; r.position.set(...(home ? o : W.island)); r.scale.setScalar(home ? s : 1); r.rotation.y = home ? a : 0; },
  },
  logo: { at: [W.epitech[0], LOGO_Y, W.epitech[2]], range: [at('school', -0.7), at('award', -0.12)], k: span(at('school', -0.46), at('school', 0.2)), mirror: FLOOR.hall },
  hall: { at: [0, FLOOR.hall, W.epitech[2]], range: [at('school', -0.75), at('award', -0.1)], k: span(at('school', -0.7), at('school', -0.02)), mirror: FLOOR.hall, shadow: false },
  medal: { at: [W.stage[0], W.stage[1] + AWARD_Y, W.stage[2]], range: [at('award', -0.6), at('cloud', -0.3)], k: span(at('award', -0.5), at('award', 0.06)), mirror: FLOOR.hall, print: 'medal', move: (r, p) => { r.rotation.y = 0.3 - ramp([[at('award', -0.1), 0], [at('award', 1.2), 0.62]], p); } },
  podium: { at: [W.stage[0], W.stage[1], W.stage[2]], range: [at('award', -0.8), at('cloud', -0.3)], k: span(at('award', -0.7), at('award', -0.1)), mirror: FLOOR.hall },
  cloud: { at: [0, 0, 0], range: [at('award', 1.1), at('systems', -0.3)], k: span(at('cloud', -0.85), at('cloud', 0.1)) },
  local: { at: ZONES.local.c, range: [at('award', 1.1), at('systems', -0.3)], k: span(at('cloud', -0.6), at('cloud', 0)) },
  aisle: { at: [0, FLOOR.dc, W.hall.z0], range: hallRange, k: span(at('systems', -0.7), at('systems', 0)), shadow: false },
  racksA: { at: [0, FLOOR.dc, W.hall.z0], range: hallRange, k: span(at('systems', -0.72), at('systems', 0.16)), wave: [4, W.hall.z1 - W.hall.z0, 1.6], mirror: FLOOR.dc, shadow: false },
  racksB: { at: [0, FLOOR.dc, W.hall.z0], range: hallRange, k: span(at('systems', -0.72), at('systems', 0.16)), wave: [4, W.hall.z1 - W.hall.z0, 1.6], mirror: FLOOR.dc, shadow: false },
  rackHero: { at: [0, FLOOR.dc, W.hall.z0], range: hallRange, k: span(at('systems', -0.72), at('systems', 0.16)), wave: [4, W.hall.z1 - W.hall.z0, 1.6], mirror: FLOOR.dc, shadow: false },
  server: { at: W.server, range: [at('systems', -0.2), at('security', -0.4)], k: span(at('systems', -0.6), at('systems', -0.1)), open: [[at('systems', 0.62), 0], [at('systems', 0.92), 0.9], [at('systems', 1.02), 0.9], [at('security', -0.8), 0]], move: (r, p) => { r.scale.setScalar(0.128); r.rotation.y = -Math.PI / 2; r.position.x = W.server[0] + 1.73 - ramp(drawer, p) * 3.1; } },
  gates: { at: [W.gates.x, W.gates.y, W.gates.z0], range: [at('systems', 0.9), at('figure', 0)], k: span(at('security', -0.95), at('security', 0.02)), open: [[at('security', 0.16), 0], [at('figure', -0.62), 1]], shadow: false },
  line: { at: W.line, range: [at('figure', 1), at('ai', -0.1)], k: span(at('automation', -0.85), at('automation', 0.04)), open: [[at('automation', 0.1), 0], [at('automation', 0.38), 1], [at('automation', 0.52), 0], [at('process', 0.3), 0], [at('process', 0.4), 1], [at('process', 0.52), 0], [at('process', 0.96), 0], [at('process', 1.3), 1]], mirror: FLOOR.line },
  core: { at: W.agent, range: [at('process', 0.8), at('homelab', -0.2)], k: span(at('ai', -0.85), at('ai', 0.06)) },
  gimbal0: { at: W.agent, range: [at('ai', -0.9), at('homelab', -0.2)], k: span(at('ai', -0.7), at('ai', 0.04)), move: spin(0) },
  gimbal1: { at: W.agent, range: [at('ai', -0.9), at('homelab', -0.2)], k: span(at('ai', -0.7), at('ai', 0.08)), move: spin(1) },
  gimbal2: { at: W.agent, range: [at('ai', -0.9), at('homelab', -0.2)], k: span(at('ai', -0.7), at('ai', 0.12)), move: spin(2) },
  homelab: { at: LAB_ORIGIN, range: [at('ai', 0.8), at('ansible', -0.05)], k: [[at('homelab', -0.85), 0], [at('homelab', -0.08), 0.47], [at('homelab', 0.72), 1]] },
  chassis: { at: W.ansible, range: [at('homelab', 0.92), at('jobboard', -0.3)], k: span(at('ansible', -0.85), at('ansible', -0.02)), tilt: [0.5, -0.32, 0] },
  playbook: { at: [W.ansible[0], W.ansible[1], W.ansible[2] - 9], range: [at('homelab', 0.92), at('jobboard', -0.3)], k: span(at('ansible', -0.6), at('ansible', 0)) },
  plaques: { at: W.wall, range: [at('certifications', -0.8), at('bts', -0.2)], k: span(at('certifications', -0.7), at('certifications', 0.12)), print: 'plaques' },
  components: { at: [W.board.x0, W.board.y, W.board.z], range: [at('bts', 0.6), at('paris', 0.1)], k: [[at('edt', -0.7), 0], [at('edt', 0.04), 0.5], [at('csc', 0.04), 0.76], [at('gouv', 0.04), 1]] },
  city: { at: W.paris, range: [at('gouv', 0.8), 100], k: span(at('paris', -0.9), at('paris', 0.12)) },
  blocks: { at: W.paris, range: [at('gouv', 0.8), 100], k: span(at('paris', -0.8), at('paris', 0.1)) },
};
/** Ordre de fabrication : ce que le visiteur verra d'abord sort de l'atelier en premier. */
export const orderFrom = (p: number) => (Object.keys(STAGE) as ModelId[]).sort((a, b) => {
  const far = ([x, y]: [number, number]) => (p >= x && p <= y ? -1 : p < x ? x - p : 200 + p - y), d = (c: Cue) => Math.min(far(c.range), c.again ? far(c.again) : Infinity);
  return d(STAGE[a]) - d(STAGE[b]);
});
