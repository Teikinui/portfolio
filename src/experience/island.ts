/** Échelles du relief, partagées par les strates usinées et les courbes de niveau. */
import tahiti from './data/tahiti.json';
import strata from './data/strata.json';
import { W, type V3 } from './world';
export const ISLAND_SCALE = 52 / tahiti.n;
export const ISLAND_HEIGHT = 7.4 / tahiti.max;
export const islandPoint = (cx: number, cy: number, z: number): V3 => [
  W.island[0] + (cx - tahiti.n / 2) * ISLAND_SCALE, W.island[1] + z * ISLAND_HEIGHT, W.island[2] + (cy - tahiti.m / 2) * ISLAND_SCALE,
];
/** Altitude du dessous d'une strate, sur la maquette. */
export const stratumY = (k: number) => 0.3 * Math.min(1, k) + (strata.strata[Math.min(k, strata.strata.length - 1)].z - 5) * ISLAND_HEIGHT;
