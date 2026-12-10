// Le diorama voxel dessine l'île de Tahiti elle-même : même silhouette que la côte de src/data/tahiti.js
// (Tahiti Nui, l'isthme, Tahiti Iti), une dalle épaisse, et un nœud de réseau sur chaque lieu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDiorama, gridToMap, DIMS } from '../src/scripts/tahiti-diorama.js';
import { signedDistance, places } from '../src/data/tahiti.js';

const d = buildDiorama();
const { g } = d;
const ids = Object.keys(places);
// sommet du sol : la colonne continue depuis le fond (ni mâts, ni arbres, ni frondes en surplomb)
const groundOf = (x, z) => { let y = 0; while (y < DIMS.GY && g.has(x, y, z)) y++; return y - 1; };
const topOf = (x, z) => { for (let y = DIMS.GY - 1; y >= 0; y--) if (g.has(x, y, z)) return y; return -1; };

test('un nœud de réseau par lieu, Papeete en premier, tous dans la grille', () => {
  assert.equal(d.nodes.length, ids.length);
  assert.equal(ids[0], 'papeete');
  for (const n of d.nodes) assert.ok(n.x >= 0 && n.x < DIMS.GX && n.z >= 0 && n.z < DIMS.GZ && n.y >= 0 && n.y < DIMS.GY);
});

test('la terre émergée suit la côte de Tahiti (tolérance du bruit côtier)', () => {
  let land = 0;
  let wrong = 0;
  for (let z = 0; z < DIMS.NZ; z++) {
    for (let x = 0; x < DIMS.NX; x++) {
      const [u, v] = gridToMap(x, z);
      const dist = signedDistance(u, v);
      const emerged = groundOf(x, z) >= DIMS.LAND;
      if (Math.abs(dist) > 0.12 && emerged !== dist > 0) wrong++;
      if (emerged) land++;
    }
  }
  assert.ok(land > 1800, `l’île occupe ${land} colonnes`);
  assert.ok(wrong < 40, `${wrong} colonnes hors de la silhouette`);
});

test('c’est une dalle épaisse : chaque colonne de l’île part du fond, sans trou', () => {
  for (let z = 0; z < DIMS.NZ; z += 3) {
    for (let x = 0; x < DIMS.NX; x += 3) {
      const [u, v] = gridToMap(x, z);
      if (signedDistance(u, v) > 0.15) {
        assert.ok(g.has(x, 0, z) && groundOf(x, z) >= DIMS.LAND, `colonne ${x},${z}`);
        for (let y = 0; y <= groundOf(x, z); y++) assert.ok(g.has(x, y, z));
      }
    }
  }
});

test('le large est vide : rien dans les coins du cadre', () => {
  for (const [x, z] of [[0, 0], [DIMS.NX - 1, 0], [0, DIMS.NZ - 1], [DIMS.NX - 1, DIMS.NZ - 1]]) {
    assert.ok(topOf(x, z) < 0, `coin ${x},${z}`);
  }
});

test('l’isthme relie Tahiti Nui à Tahiti Iti : tous les lieux sont joignables à pied', () => {
  const key = (x, z) => x + z * DIMS.GX;
  const land = (x, z) => x >= 0 && z >= 0 && x < DIMS.NX && z < DIMS.NZ && groundOf(x, z) >= DIMS.LAND;
  const start = d.nodes[0];
  const seen = new Set([key(Math.floor(start.x), Math.floor(start.z))]);
  const queue = [[Math.floor(start.x), Math.floor(start.z)]];
  while (queue.length) {
    const [x, z] = queue.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx; const nz = z + dz;
      if (land(nx, nz) && !seen.has(key(nx, nz))) { seen.add(key(nx, nz)); queue.push([nx, nz]); }
    }
  }
  for (const n of d.nodes) assert.ok(seen.has(key(Math.floor(n.x), Math.floor(n.z))), 'lieu isolé');
});

test('le plus haut sommet est sur Tahiti Nui, avec de la place au-dessus pour les arcs', () => {
  const [u, v] = gridToMap(d.stats.peak.x, d.stats.peak.z);
  assert.ok(u < 0.5 && v > -0.2, `sommet en ${u.toFixed(2)}, ${v.toFixed(2)}`);
  assert.ok(d.stats.peak.h < DIMS.GY - 24);
});

test('le nombre de voxels reste raisonnable pour un téléphone', () => {
  assert.ok(d.stats.voxels < 260000, `${d.stats.voxels} voxels`);
  assert.ok(d.stats.visible < 90000, `${d.stats.visible} voxels visibles`);
});
