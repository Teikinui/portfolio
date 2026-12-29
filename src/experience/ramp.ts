/** Une valeur qui suit le film : fonction pure de la position, donc réversible par construction. */
export type Keys = readonly (readonly [number, number])[];
export function ramp(keys: Keys, p: number) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, vb] = keys[i];
    if (p > b) continue;
    const [a, va] = keys[i - 1];
    if (va === vb) return va;
    const t = (p - a) / (b - a || 1);
    return va + (vb - va) * t * t * (3 - 2 * t);
  }
  return keys[keys.length - 1][1];
}
