// Données géographiques de la scène 3D : tout lieu du réseau doit se trouver sur l'île,
// et chaque lien doit relier deux lieux qui existent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coast, places, links, signedDistance, svgOutline } from '../src/data/tahiti.js';

test('la côte est un polygone fermé et lissé', () => {
  assert.ok(coast.length > 60, 'la silhouette est lissée');
  for (const [x, n] of coast) assert.ok(Number.isFinite(x) && Number.isFinite(n));
});

test('chaque lieu du réseau est à terre, à 0,12 unité au moins de la côte', () => {
  for (const [id, p] of Object.entries(places)) {
    assert.ok(signedDistance(p.x, p.n) > 0.12, `${id} doit être dans les terres`);
  }
});

test('Papeete est la clé du réseau, au nord-ouest de Tahiti Nui', () => {
  assert.equal(places.papeete.key, true);
  assert.ok(places.papeete.x < 0 && places.papeete.n > 1);
  assert.equal(Object.values(places).filter((p) => p.key).length, 1);
});

test('chaque lien relie deux lieux connus, sans doublon', () => {
  const seen = new Set();
  for (const [a, b] of links) {
    assert.ok(places[a] && places[b], `${a} — ${b}`);
    assert.notEqual(a, b);
    const key = [a, b].sort().join('|');
    assert.ok(!seen.has(key), `lien doublon ${key}`);
    seen.add(key);
  }
});

test('tout le réseau est connexe', () => {
  const ids = Object.keys(places);
  const reach = new Set([ids[0]]);
  for (let pass = 0; pass < ids.length; pass++) {
    for (const [a, b] of links) {
      if (reach.has(a)) reach.add(b);
      if (reach.has(b)) reach.add(a);
    }
  }
  assert.equal(reach.size, ids.length);
});

test('le repli sans WebGL dessine la même côte', () => {
  const { d, viewBox, pin } = svgOutline();
  assert.match(d, /^M[\d.\- ,L]+Z$/);
  assert.equal(viewBox.split(' ').length, 4);
  assert.ok(pin.x > 0 && pin.x < 1 && pin.y > 0 && pin.y < 1, 'la épingle de Papeete est en pourcentage du cadre');
});
