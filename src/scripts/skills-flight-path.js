// Coordonnées continues sur cinq escales. z décroît : l'avion avance vers le fond du décor.
export const FLIGHT_SPAN = 5;
export const WORLD_SPACING = 74;
export const GATE_Z = -47;
export function flightSample(progress) {
  const t = Math.max(0, Math.min(FLIGHT_SPAN, progress));
  const z = 17 - t * WORLD_SPACING;
  // Slalom doux ; l'amplitude retombe à zéro face à la porte pour la traverser au centre.
  const env = Math.min(1, Math.abs(z - GATE_Z) / 16);
  const x = Math.sin(t * Math.PI * 2.3) * 1.5 * env;
  return { world: Math.min(4, Math.floor(t)), x, y: 3.7 + Math.sin(t * Math.PI) * 0.18, z };
}
// Même courbe, prolongée avant le départ (la caméra suit l'avion de quelques mètres).
export function pathAt(t) {
  if (t >= 0) return flightSample(t);
  const p = flightSample(0);
  return { ...p, z: 17 - t * WORLD_SPACING };
}
