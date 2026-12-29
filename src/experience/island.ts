/** Échelles et repères du relief, partagés par les strates usinées, les courbes de niveau et les lumières de la côte. */
import strata from './data/strata.json';
import { W, type V3 } from './world';

export const ISLAND_SCALE = 52 / strata.n;
const ISLAND_HEIGHT = 7.4 / strata.max;
/** Altitude du dessous d'une strate, sur la maquette. */
export const stratumY = (k: number) => 0.3 * Math.min(1, k) + (strata.strata[Math.min(k, strata.strata.length - 1)].z - 5) * ISLAND_HEIGHT;

/** Contours d'une strate, en coordonnées de la maquette (x vers l'est, z vers le sud) : un tour extérieur, puis ses trous. */
export const ringsOf = (k: number): [number, number][][][] => (strata.strata[k].polys as number[][][]).map((poly) => poly.map((r) => {
  const o: [number, number][] = [];
  for (let i = 0; i < r.length; i += 2) o.push([(r[i] / 20 - strata.n / 2) * ISLAND_SCALE, (r[i + 1] / 20 - strata.m / 2) * ISLAND_SCALE]);
  return o;
}));
export function onLand(k: number, x: number, z: number) {
  let inside = false;
  for (const poly of ringsCached(k)) for (const r of poly) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside;
  return inside;
}
const cache = new Map<number, [number, number][][][]>();
const ringsCached = (k: number) => { if (!cache.has(k)) cache.set(k, ringsOf(k)); return cache.get(k)!; };

/** De la maquette à la scène d'ouverture. */
export function toHome(x: number, y: number, z: number): V3 {
  const { at, s, r } = W.home, c = Math.cos(r), n = Math.sin(r);
  return [at[0] + (x * c + z * n) * s, at[1] + y * s, at[2] + (z * c - x * n) * s];
}
/** Le trait de côte, à pas constant, avec sa normale tournée vers le large. */
export function coast(step: number) {
  const ring = ringsOf(0).map((p) => p[0]).sort((a, b) => b.length - a.length)[0], pts: [number, number][] = [];
  let left = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left < L; left += step) pts.push([a[0] + ((b[0] - a[0]) * left) / L, a[1] + ((b[1] - a[1]) * left) / L]);
    left -= L;
  }
  const n = pts.length, span = Math.max(1, Math.round(1.4 / step));
  return pts.map(([x, z], i) => {
    const a = pts[(i - span + n) % n], b = pts[(i + span) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L;
    if (onLand(0, x + nx * 0.5, z + nz * 0.5)) { nx = -nx; nz = -nz; }
    return { x, z, nx, nz };
  });
}
/** Papeete, sur la côte nord-ouest : la ville d'où partent les lignes. */
export const PAPEETE = (() => {
  const c = coast(0.4), xs = c.map((p) => p.x), zs = c.map((p) => p.z), x0 = Math.min(...xs), z0 = Math.min(...zs), x = x0 + (Math.max(...xs) - x0) * 0.1, z = z0 + (Math.max(...zs) - z0) * 0.1;
  return c.reduce((m, p) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(m.x - x, m.z - z) ? p : m));
})();
