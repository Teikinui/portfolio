// Projection isométrique 2:1 : fonctions pures partagées par les scènes des projets.
export const U = 12; // largeur d'une demi-case, en unités du viewBox

export const iso = (x, y, z = 0) => [(x - y) * U, ((x + y) * U) / 2 - z * U];
export const pts = (list) => list.map(([a, b]) => `${+a.toFixed(1)},${+b.toFixed(1)}`).join(' ');

// Un bloc : dessus, face gauche (côté +y) et face droite (côté +x), en chaînes `points`.
export function cube(x, y, z, w, d, h) {
  return {
    top: pts([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)]),
    left: pts([iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)]),
    right: pts([iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)]),
  };
}

// Un rectangle posé sur la face droite d'un bloc (plan x = X), entre y1..y2 et z1..z2.
export const faceX = (X, y1, y2, z1, z2) => pts([iso(X, y1, z1), iso(X, y2, z1), iso(X, y2, z2), iso(X, y1, z2)]);

// Vecteur de déplacement écran entre deux points de la grille.
export const delta = (a, b) => [b[0] - a[0], b[1] - a[1]];

// Pointe de flèche (triangle) en (x, y), orientée selon l'angle `a` (radians).
export const tri = (x, y, a, s = 6) =>
  pts([[x + Math.cos(a) * s, y + Math.sin(a) * s], [x + Math.cos(a + 2.5) * s, y + Math.sin(a + 2.5) * s], [x + Math.cos(a - 2.5) * s, y + Math.sin(a - 2.5) * s]]);
