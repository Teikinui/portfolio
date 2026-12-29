/**
 * Prépare les décors avant qu'on y arrive. Un objet jamais dessiné coûte une compilation de shader et l'envoi
 * de sa géométrie à sa première image : de quoi figer le défilement plus de 300 ms. Ici, les programmes se
 * compilent en parallèle, puis chaque pièce est dessinée une fois, hors champ, pendant une image calme.
 */
import * as THREE from 'three';

type Item = { parts: THREE.Object3D[]; asked: boolean; at: number };
const queue: Item[] = [];
let staged: { o: THREE.Object3D; y: number; visible: boolean }[] = [], target: THREE.WebGLRenderTarget | null = null, rest = 0;

export const preheat = (...parts: (THREE.Object3D | null)[]) => { queue.push({ parts: parts.filter((o) => !!o), asked: false, at: 0 }); };
export const clearPreheat = () => { queue.length = 0; staged = []; target?.dispose(); target = null; };

/** Les programmes dépendent de la cible du rendu : on compile pour celle de la chaîne d'effets, pas pour l'écran. */
export function compileFor(gl: THREE.WebGLRenderer, objects: THREE.Object3D[], camera: THREE.Camera, scene: THREE.Scene) {
  target ??= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const before = gl.getRenderTarget(), ready: Promise<unknown>[] = [];
  gl.setRenderTarget(target);
  for (const o of objects) ready.push(gl.compileAsync(o, camera, scene));
  gl.setRenderTarget(before);
  return Promise.all(ready);
}

/** Juste avant le rendu : une pièce à la fois, très loin sous la scène. */
export function stage(gl: THREE.WebGLRenderer, camera: THREE.Camera, scene: THREE.Scene, now: number) {
  // Les trois prochaines pièces se compilent en avance, sans bloquer
  for (const item of queue.slice(0, 3)) if (!item.asked) { item.asked = true; item.at = Infinity; void compileFor(gl, item.parts, camera, scene).then(() => { item.at = performance.now(); }); break; }
  if (rest-- > 0 || !queue.length || queue[0].at > now) return;
  rest = 1;
  for (const o of queue.shift()!.parts) { staged.push({ o, y: o.position.y, visible: o.visible }); if (!o.visible) { o.position.y -= 6000; o.visible = true; if (!o.matrixAutoUpdate) o.updateMatrix(); } }
}
/** Juste après le rendu : chaque pièce retrouve sa place. */
export function strike() {
  for (const { o, y, visible } of staged) if (!visible) { o.position.y = y; o.visible = false; if (!o.matrixAutoUpdate) o.updateMatrix(); }
  staged = [];
}
