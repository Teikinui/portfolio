/** Ce que l'atelier fabrique. Aucune dépendance au DOM : tout peut être construit dans un worker. */
import { Sculpt, type SculptData } from '../kit/sculpt';
import { SERVER_SCALE, SERVERS } from '../plan';
import { W } from '../world';
import { cloud } from './cloud';
import { motherboard, rack, server } from './computer';
import { aisle, gates } from './datacenter';
import { homelab } from './homelab';
import { blocksOfParis, city, components, island, plaques } from './journey';
import { assembly, core, gimbal, playbook } from './line';
import { hall, logotype, medal, podium } from './school';

export type Model = { solid?: Sculpt; glass?: Sculpt; /** x, y, z, rotation Y, échelle (×3) */ instances?: Float32Array };
type Build = (fine: boolean) => Model;
const solid = (fn: (sc: Sculpt, fine: boolean) => void): Build => (fine) => { const sc = new Sculpt(); fn(sc, fine); return { solid: sc }; };
const both = (fn: (sc: Sculpt, gl: Sculpt, fine: boolean) => void): Build => (fine) => { const sc = new Sculpt(), gl = new Sculpt(); fn(sc, gl, fine); return { solid: sc, glass: gl }; };
const row = (list: number[][]) => new Float32Array(list.flat());

const PITCH = 2.62;
/** Rangées de baies : trois modèles alternés, une place laissée libre pour le serveur que l'on sort. */
const racks = (variant: number): Build => () => {
  const sc = new Sculpt(); rack(sc, 11 + variant * 37, variant === 2 ? 13 : -1);
  const at: number[][] = [], { x, z0, z1 } = W.hall; let i = 0;
  for (let z = z0; z > z1; z -= PITCH, i++) for (const s of [1, -1]) {
    const hero = s === 1 && Math.abs(z - W.server[2]) < PITCH / 2, v = hero ? 2 : (i + (s > 0 ? 0 : 1)) % 2;
    if (v === variant) at.push([x + s * 2.62, 0, z - z0, s > 0 ? 0 : Math.PI, 1, 1, 1]);
  }
  return { solid: sc, instances: row(at) };
};
export const RACK_Z = (() => { let best = W.hall.z0; for (let z = W.hall.z0; z > W.hall.z1; z -= PITCH) if (Math.abs(z - W.server[2]) < Math.abs(best - W.server[2])) best = z; return best; })();

export const MODELS = {
  module: both((sc, gl, fine) => motherboard(sc, gl, fine, true)),
  logo: solid((sc) => logotype(sc, 44)),
  hall: solid((sc) => hall(sc)),
  medal: solid((sc, fine) => medal(sc, fine)),
  podium: solid((sc) => podium(sc)),
  cloud: both((sc, gl) => cloud(sc, gl)),
  local: () => { const sc = new Sculpt(); rack(sc, 91); return { solid: sc, instances: row([-1, 0, 1].map((k) => [k * 2.6 - 0.2, 0.28, 1.3, Math.PI / 2, 0.62, 0.62, 0.62])) }; },
  aisle: solid((sc, fine) => aisle(sc, fine)),
  racksA: racks(0),
  racksB: racks(1),
  rackHero: racks(2),
  server: solid((sc, fine) => server(sc, fine)),
  gates: solid((sc, fine) => gates(sc, fine)),
  line: both((sc, gl, fine) => assembly(sc, gl, fine)),
  core: both((sc, gl, fine) => core(sc, gl, fine)),
  gimbal0: solid((sc, fine) => gimbal(sc, 0, fine)),
  gimbal1: solid((sc, fine) => gimbal(sc, 1, fine)),
  gimbal2: solid((sc, fine) => gimbal(sc, 2, fine)),
  homelab: both((sc, gl, fine) => homelab(sc, gl, fine)),
  chassis: (fine) => { const sc = new Sculpt(); server(sc, fine, { board: false }); const [x, y, z] = W.ansible; return { solid: sc, instances: row(SERVERS.map((s) => [s[0] - x, s[1] - y, s[2] - z, 0, SERVER_SCALE, SERVER_SCALE, SERVER_SCALE])) }; },
  playbook: both((sc, gl) => playbook(gl, sc)),
  plaques: both((sc, gl) => plaques(sc, gl)),
  island: solid((sc) => island(sc)),
  components: both((sc, gl, fine) => components(sc, gl, fine)),
  city: both((sc, gl) => city(sc, gl)),
  blocks: () => { const sc = new Sculpt(); sc.piece({ delay: 0, from: [0, -1, 0] }, () => sc.box(0, 0, 0, 1, 1, 1, { c: [0.16, 0.166, 0.18], metal: 0.9, rough: 0.4, pat: 1 }, { bevel: 0.05 })); return { solid: sc, instances: blocksOfParis() }; },
} satisfies Record<string, Build>;
export type ModelId = keyof typeof MODELS;
export const MODEL_IDS = Object.keys(MODELS) as ModelId[];

export type ModelData = { id: ModelId; solid?: SculptData; glass?: SculptData; instances?: Float32Array };
export function buildModel(id: ModelId, fine: boolean): ModelData {
  const m: Model = (MODELS[id] as Build)(fine);
  return { id, solid: m.solid?.data(), glass: m.glass?.data(), instances: m.instances };
}
