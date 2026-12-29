/** Repères de l'univers. Toutes les scènes vivent dans le même espace, dans l'ordre du film. */
export type V3 = [number, number, number];

export const FLOOR = { hall: -7, dc: -34, figure: -38, line: -38, lab: -26 };

export const W = {
  epitech: [0, 0, -64] as V3,
  /** Tahiti à l'ouverture, au ras de la mer : la même île reviendra plus tard, plus grande, sous un autre angle */
  home: { at: [9, -7, 14] as V3, s: 0.64, r: -0.55 },
  stage: [0, -7, -98] as V3,
  cloud: [0, 8, -168] as V3,
  hall: { x: 0, y: FLOOR.dc, z0: -150, z1: -206 },
  /** le serveur que l'on sort de sa baie */
  server: [2.62, FLOOR.dc + 4.35, -196] as V3,
  gates: { x: 0, y: -29, z0: -246, z1: -276 },
  figure: [0, -27, -340] as V3,
  line: [0, FLOOR.line, -392] as V3,
  agent: [74, -18, -392] as V3,
  lab: { y: FLOOR.lab, z: -392, x: [132, 154, 178, 204, 226, 246] as [number, number, number, number, number, number] },
  ansible: [300, -20, -392] as V3,
  jobboard: [362, -18, -392] as V3,
  memory: [424, -18, -392] as V3,
  wall: [484, -18, -396] as V3,
  island: [560, -34, -392] as V3,
  board: { y: -34, z: -392, x0: 582, x1: 712 },
  stations: [606, 636, 668] as [number, number, number],
  paris: [748, -34, -392] as V3,
  /** le campus, sur la vraie carte : au sud de la Seine, juste après le périphérique */
  mapScale: 64 / 13800,
  final: [838, -26, -392] as V3,
};

/** Dernier point de vue, et cadre dans lequel les initiales se recomposent (repère de l'objectif). */
export const FINAL = {
  wide: { pos: [792, -14, -330] as V3, look: [846, -17, -404] as V3, distance: 84, size: 24, origin: [3.4, -9.5] as [number, number] },
  tall: { pos: [792, -14, -330] as V3, look: [842, -19, -400] as V3, distance: 84, size: 14, origin: [-11.6, 5.4] as [number, number] },
};
