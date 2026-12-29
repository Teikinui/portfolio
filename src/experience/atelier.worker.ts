/** L'atelier travaille hors du fil principal : la page reste fluide pendant que la scène se fabrique. */
import { buffersOf } from './kit/sculpt';
import { buildModel, type ModelId } from './sets';
import { buildFormations, packFormations } from './swarm/formations';

export type Order = { formations?: { count: number; density: number }; models: ModelId[]; fine: boolean };
const post = self as unknown as { postMessage(m: unknown, t: Transferable[]): void; onmessage: ((e: MessageEvent<Order>) => void) | null };
post.onmessage = ({ data }) => {
  // Les modèles arrivent dans l'ordre du film ; la matière instanciée part juste après le premier
  const [first, ...rest] = data.models;
  const send = (id: ModelId) => { const m = buildModel(id, data.fine); post.postMessage({ model: m }, [...(m.solid ? buffersOf(m.solid) : []), ...(m.glass ? buffersOf(m.glass) : []), ...(m.instances ? [m.instances.buffer as ArrayBuffer] : [])]); };
  send(first);
  if (data.formations) { const f = packFormations(buildFormations(data.formations.count, data.formations.density)); post.postMessage({ formations: f }, [f.data.buffer as ArrayBuffer]); }
  rest.forEach(send);
  post.postMessage({ done: true }, []);
};
