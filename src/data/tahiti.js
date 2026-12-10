// Géographie éditoriale de Tahiti : Tahiti Nui au nord-ouest, Tahiti Iti au sud-est.
// Les coordonnées sont [x vers l'est, n vers le nord] en unités de scène ; ce n'est pas une carte.
// Ce fichier n'importe rien : la scène 3D, le repli SVG et les tests le lisent tel quel.

// Silhouette relevée sur une vue de Tahiti (nord en haut) : pixels d'un cadre de 788 px, ramenés à des unités de scène.
const px = [
  [225, 150], [250, 160], [300, 163], [345, 172], [380, 190], [430, 205], [465, 222], [492, 248], [507, 280], [508, 312],
  [497, 345], [497, 380], [500, 410], [505, 437],
  [560, 448], [620, 447], [675, 457], [720, 472], [752, 495], [766, 525], [763, 565], [748, 600], [722, 625], [690, 638],
  [645, 632], [600, 618], [560, 598], [530, 572], [516, 545], [514, 520], [497, 497], [470, 478], [462, 462],
  [445, 483], [408, 490], [372, 500], [335, 497], [290, 497], [250, 512], [200, 497], [150, 480], [112, 465], [96, 440],
  [90, 405], [70, 368], [48, 335], [42, 300], [46, 262], [38, 235], [62, 214], [100, 205], [145, 193], [190, 178], [212, 160],
];
const raw = px.map(([x, y]) => [(x - 402) / 100, (395 - y) / 100]);

// Chaikin : chaque passe coupe les angles, la côte devient organique.
function chaikin(points) {
  const out = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
    out.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
  });
  return out;
}

export const coast = chaikin(chaikin(raw));

// Les lieux du réseau : Papeete est l'origine du fil, les autres sont des repères de l'île.
export const places = {
  papeete: { x: -2.97, n: 1.33, label: 'Papeete', key: true },
  mahina: { x: -1.87, n: 1.8 },
  punaauia: { x: -3.02, n: 0.35 },
  paea: { x: -2.62, n: -0.45 },
  taravao: { x: 1.43, n: -1.05 },
  tautira: { x: 0.43, n: 0.95 },
  teahupoo: { x: 2.88, n: -1.9 },
};

export const links = [
  ['papeete', 'mahina'], ['papeete', 'punaauia'], ['punaauia', 'paea'],
  ['mahina', 'taravao'], ['paea', 'taravao'], ['taravao', 'tautira'],
  ['taravao', 'teahupoo'], ['tautira', 'teahupoo'],
];

// Cadre de la scène : l'île y tient avec le large autour.
export const bounds = { x: [-3.9, 3.9], n: [-2.7, 2.7] };

// Distance signée à la côte : positive à terre, négative en mer.
export function signedDistance(x, n) {
  let inside = false;
  let best = Infinity;
  for (let i = 0, j = coast.length - 1; i < coast.length; j = i++) {
    const [xi, yi] = coast[i];
    const [xj, yj] = coast[j];
    if ((yi > n) !== (yj > n) && x < ((xj - xi) * (n - yi)) / (yj - yi) + xi) inside = !inside;
    const dx = xj - xi;
    const dy = yj - yi;
    const t = Math.max(0, Math.min(1, ((x - xi) * dx + (n - yi) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (xi + t * dx), n - (yi + t * dy)));
  }
  return inside ? best : -best;
}

// Repli sans WebGL : la même côte en SVG, le nord en haut, et la position de Papeete en pourcentage du cadre.
export function svgOutline() {
  const [x0, x1] = [-3.9, 3.9];
  const [y0, y1] = [-2.7, 2.7];
  const f = (v) => v.toFixed(3);
  const d = `${coast.map(([x, n], i) => `${i ? 'L' : 'M'}${f(x)} ${f(-n)}`).join(' ')}Z`;
  const p = places.papeete;
  return {
    d,
    viewBox: `${x0} ${y0} ${x1 - x0} ${y1 - y0}`,
    pin: { x: (p.x - x0) / (x1 - x0), y: (-p.n - y0) / (y1 - y0) },
  };
}
