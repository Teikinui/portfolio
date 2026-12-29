/** Échelles du relief, partagées par les strates usinées et les courbes de niveau. */
import strata from './data/strata.json';

export const ISLAND_SCALE = 52 / strata.n;
const ISLAND_HEIGHT = 7.4 / strata.max;
/** Altitude du dessous d'une strate, sur la maquette. */
export const stratumY = (k: number) => 0.3 * Math.min(1, k) + (strata.strata[Math.min(k, strata.strata.length - 1)].z - 5) * ISLAND_HEIGHT;
