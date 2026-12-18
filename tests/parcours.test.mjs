import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const journey = html.split('id="parcours"')[1]?.split(/<section\b[^>]*\bid="projets"/)[0];
const figure = (block, id) => block.split(`data-map="${id}"`)[1]?.split('</figure>')[0];

test('la frise du parcours montre les six périodes, de Tahiti à Paris', () => {
  const map = figure(html, 'timeline');
  assert.ok(map, 'frise du parcours');
  assert.match(map, /<svg\b[^>]*role="img"[^>]*aria-label="[^"]{60,}"/);
  for (const id of ['bts', 'edt', 'csc', 'gouv', 'epitech', 'alternance']) assert.match(map, new RegExp(`data-item="${id}"`), id);
  for (const text of ['Électricité de Tahiti', 'Chang Sang Consulting', 'Polynésie française', 'EPITECH Paris', 'Île-de-France']) assert.ok(map.includes(text), text);
});

test('la carte de la frise annonce Tahiti puis Paris et explique ses icônes', () => {
  const card = html.split('data-rise')[1]?.split('</figure>')[0];
  assert.ok(card, 'carte de la frise');
  assert.match(card, /class="rise__title"[^>]*>Mon parcours, de Tahiti à Paris</);
  assert.match(card, /#i-graduation[\s\S]*Formation[\s\S]*#i-building[\s\S]*Expérience/);
  assert.doesNotMatch(card, /de 2022 à 2029/);
});

test('plus de plan de métro : ni « prochain arrêt » ni lignes colorées', () => {
  assert.doesNotMatch(html, /Prochain arrêt|correspondance/i);
  assert.doesNotMatch(html, /--l-(cloud|ctr|auto|net|sys)/);
});

test('cinq étapes dans l’ordre, chacune avec son texte et son schéma, en alternance', () => {
  assert.ok(journey);
  const steps = [...journey.matchAll(/<li class="step( step--flip)?" data-step="([a-z]+)"/g)];
  assert.deepEqual(steps.map(([, , id]) => id), ['bts', 'edt', 'csc', 'gouv', 'epitech']);
  steps.forEach(([, flip], i) => assert.equal(Boolean(flip), i % 2 === 1, `alternance de l’étape ${i + 1}`));
  for (const [, , id] of steps) {
    const block = journey.split(`data-step="${id}"`)[1].split('</li>\n')[0];
    assert.match(block, /class="step__text"/, id);
    assert.match(block, /<h3\b/, id);
    const fig = figure(block, `step-${id}`);
    assert.ok(fig, `schéma de ${id}`);
    assert.match(fig, /<svg\b[^>]*role="img"[^>]*aria-label="[^"]{40,}"/, id);
    assert.match(block, /class="chip/, `outils de ${id}`);
  }
});

test('les dates et les employeurs viennent du CV, sans rien d’inventé', () => {
  for (const text of ['Mai\u00a0– juin 2023', 'Janv.\u00a0– févr. 2024', 'Nov. 2024\u00a0– août 2026', '2026\u00a0– 2029', '2022\u00a0– 2024']) {
    assert.ok(journey.includes(text), text);
  }
  assert.match(journey, /Plus de 3[\s\u00a0\u202f]000/);
  assert.doesNotMatch(journey, /stage|stagiaire|diplômé|obtenu/i);
});
