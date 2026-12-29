/** Commande la fabrication de la scène et distribue les pièces à mesure qu'elles arrivent. */
import type { ModelData, ModelId } from './sets';
import type { packFormations } from './swarm/formations';
import type { Quality } from './quality';

type Packed = ReturnType<typeof packFormations>;
type Delivery = { model?: ModelData; formations?: Packed; done?: boolean };
export type Atelier = { models: Map<ModelId, ModelData>; formations: Packed | null; done: boolean; stop(): void };

export function openAtelier(quality: Quality, order: ModelId[]): Atelier {
  const shop: Atelier = { models: new Map(), formations: null, done: false, stop: () => {} };
  const receive = (d: Delivery) => { if (d.model) shop.models.set(d.model.id, d.model); if (d.formations) shop.formations = d.formations; if (d.done) shop.done = true; };
  const request = { formations: { count: quality.blocks, density: quality.density }, models: order, fine: quality.fine };
  /** Sans worker (navigateur restreint), la même chose sur place, une pièce par tâche. */
  const here = async () => {
    const [{ buildModel }, { buildFormations, packFormations: pack }] = await Promise.all([import('./sets'), import('./swarm/formations')]);
    receive({ formations: pack(buildFormations(quality.blocks, quality.density)) });
    for (const id of order) { if (!shop.models.has(id)) receive({ model: buildModel(id, quality.fine) }); await new Promise((r) => setTimeout(r)); }
    receive({ done: true });
  };
  try {
    const worker = new Worker(new URL('./atelier.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<Delivery>) => { receive(e.data); if (e.data.done) worker.terminate(); };
    worker.onerror = () => { worker.terminate(); void here(); };
    worker.postMessage(request);
    shop.stop = () => worker.terminate();
  } catch { void here(); }
  return shop;
}
