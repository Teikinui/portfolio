import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stack } from '../src/data/content.js';
import { families } from '../src/data/skills.js';

const html = readFileSync('dist/index.html', 'utf8');
const section = html.split('id="competences"')[1].split(/<section\b[^>]*\bid="formation"/)[0];
const esc = (s) => s.replace(/&/g, '&amp;');
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

test('cinq familles de compétences, chacune avec son schéma accessible', () => {
  const figs = section.split('<figure').slice(1).map((f) => f.split('</figure>')[0]);
  assert.equal(figs.length, 5);
  for (const f of figs) {
    assert.match(f, /<svg[^>]*role="img"[^>]*aria-label="[^"]{40,}"/);
    assert.ok((f.match(/<[a-z]+/g) || []).length < 400);
    assert.equal((f.match(/<text[^>]*>\s*[0-9①②③④]+\s*<\/text>/g) || []).length, 0);
  }
});

test('tous les outils de stack sont en texte, dans des boutons', () => {
  for (const g of stack) {
    assert.ok(section.includes(esc(g.group)), g.group);
    for (const it of g.items) assert.match(section, new RegExp(`<button[^>]*data-tool="${rx(esc(it))}"[^>]*>\\s*(?:<svg[\\s\\S]*?</svg>)?\\s*${rx(esc(it))}`), it);
  }
});

test('onglets en tête, actions et outils après le schéma', () => {
  assert.match(section, /role="tablist"/);
  assert.equal((section.match(/role="tab"/g) || []).length, 5);
  assert.ok((section.match(/data-action="/g) || []).length >= 5);
  for (const panel of section.split('role="tabpanel"').slice(1)) {
    assert.match(panel, /<\/figure>[\s\S]*data-action="[\s\S]*data-tool="/);
    assert.doesNotMatch(panel.split('</figure>')[0], /data-(action|tool)="/);
  }
});

test('chaque simulation suit des nœuds reliés par un même chemin', () => {
  for (const f of families) {
    const ids = new Set(Object.keys(f.map.nodes));
    for (const route of Object.values(f.routes ?? {})) {
      assert.ok(route.every((id) => ids.has(id)), `${f.id} : nœud inconnu`);
      const line = f.map.lines.find((l) => route.every((id) => l.stops.includes(id)));
      assert.ok(line, `${f.id} : la route ${route.join(' → ')} doit suivre un seul chemin`);
      const idx = route.map((id) => line.stops.indexOf(id));
      assert.deepEqual(idx, [...idx].sort((a, b) => a - b), `${f.id} : route dans l’ordre du chemin`);
    }
  }
});

test('le déploiement relie Intune, postes, Linux et NAS', () => {
  const systems = families.find(({ id }) => id === 'systems');
  assert.deepEqual(systems.routes.run, ['intune', 'postes', 'linux', 'nas']);
});
