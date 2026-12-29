import type { V3 } from './world';

export type Key = { p: number; pos: V3; look: V3; fov?: number; roll?: number };
export type Pose = { pos: V3; look: V3; fov: number; roll: number };

/**
 * Spline d'Hermite à pas non uniforme : position ET vitesse sont continues à chaque clé.
 * C'est ce qui fait du parcours un plan-séquence plutôt qu'une suite de déplacements.
 */
export function createTrack(keys: Key[]) {
  const n = keys.length;
  const flat = keys.map((k) => [...k.pos, ...k.look, k.fov ?? 34, k.roll ?? 0]);
  const dims = flat[0].length;
  const slope = flat.map((_, i) => {
    if (i === 0 || i === n - 1) return new Array<number>(dims).fill(0);
    const h0 = keys[i].p - keys[i - 1].p, h1 = keys[i + 1].p - keys[i].p;
    return flat[i].map((v, d) => {
      const a = (v - flat[i - 1][d]) / h0, b = (flat[i + 1][d] - v) / h1;
      // Moyenne harmonique : jamais de dépassement, la caméra ne recule pas pour repartir
      if (a * b <= 0) return 0;
      const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
      return (w0 + w1) / (w0 / a + w1 / b);
    });
  });
  const v = new Array<number>(dims);
  return (p: number, out: Pose): Pose => {
    let i = 0;
    while (i < n - 2 && p > keys[i + 1].p) i++;
    const h = keys[i + 1].p - keys[i].p, t = Math.min(1, Math.max(0, (p - keys[i].p) / h));
    const t2 = t * t, t3 = t2 * t;
    const a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2;
    for (let k = 0; k < dims; k++) v[k] = a * flat[i][k] + b * h * slope[i][k] + c * flat[i + 1][k] + d * h * slope[i + 1][k];
    out.pos[0] = v[0]; out.pos[1] = v[1]; out.pos[2] = v[2];
    out.look[0] = v[3]; out.look[1] = v[4]; out.look[2] = v[5];
    out.fov = v[6]; out.roll = v[7];
    return out;
  };
}
