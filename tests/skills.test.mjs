import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stack } from '../src/data/content.js';
import { families, linkGeom } from '../src/data/skills-scenes.js';

const html = readFileSync('dist/index.html', 'utf8');
const section = html.split('id="competences"')[1].split(/<\/section>\s*<\/div>\s*<\/div>\s*<\/section>/)[0];
const esc = (s) => s.replace(/&/g, '&amp;');

test('5 schémas accessibles dans la section compétences', () => {
  const figs = section.split('<figure').slice(1).map((f) => f.split('</figure>')[0]);
  assert.equal(figs.length, 5);
  for (const f of figs) {
    assert.match(f, /<svg[^>]*role="img" aria-label="[^"]{40,}"/);
    assert.ok((f.match(/<[a-z]+/g) || []).length < 400);
    assert.equal((f.match(/<text[^>]*>\s*[0-9①②③④]+\s*<\/text>/g) || []).length, 0);
  }
});

test('tous les outils de stack sont en texte, dans des boutons', () => {
  for (const g of stack) {
    assert.ok(section.includes(esc(g.group)), g.group);
    for (const it of g.items) assert.match(section, new RegExp(`<button[^>]*data-tool="${it.replace(/[/.]/g, '\$&')}"[^>]*>\s*${it.replace(/[/.]/g, '\$&')}`), it);
  }
});

test('onglets en tête, action et outils après le schéma', () => {
  assert.match(section, /role="tablist"/);
  assert.equal((section.match(/role="tab"/g) || []).length, 5);
  assert.ok((section.match(/data-action="/g) || []).length >= 5);
  for (const panel of section.split('role="tabpanel"').slice(1)) {
    assert.match(panel, /<\/figure>[\s\S]*data-action="[\s\S]*data-tool="/);
    assert.doesNotMatch(panel.split('</figure>')[0], /data-(action|tool)="/);
  }
});

test('le déploiement relie Intune, postes, Linux et NAS, sans pénétrer dans le NAS', () => {
  const systems = families.find(({ id }) => id === 'systems');
  const route = ['intune', 'postes', 'linux', 'nas'];
  assert.deepEqual(systems.routes.run, route);
  assert.deepEqual(systems.links.map(({ a, b }) => [a, b]), route.slice(1).map((b, i) => [route[i], b]));
  const nas = systems.nodes.find(({ id }) => id === 'nas');
  const storage = systems.links.at(-1);
  for (const [mode, center] of [['d', nas.x], ['m', nas.m[0]]]) {
    const { x1, x2 } = linkGeom(systems, storage, mode);
    // La face la plus à droite est à 43,2 unités, la pointe avance de 7 unités.
    assert.ok(x1 > x2 && x2 - 7 >= center + 43.2);
  }
});
