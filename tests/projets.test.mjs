import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projects } from '../src/data/content.js';

const ids = ['infra', 'ansible', 'obsidian', 'jobboard'];
const home = readFileSync('dist/index.html', 'utf8');
const block = home.split('id="projets"')[1]?.split(/<section\b[^>]*\bid="competences"/)[0];

function checkMap(page, id) {
  const fig = page.split(`data-map="project-${id}"`)[1]?.split('</figure>')[0];
  assert.ok(fig, `schéma ${id}`);
  assert.match(fig, /<svg\b[^>]*role="img"[^>]*aria-label="[^"]{30,}"/, id);
  assert.ok((fig.match(/<[a-z]+/g) || []).length < 400, `${id} : schéma trop lourd`);
  assert.doesNotMatch(fig, /<figcaption/, id);
}

test('chaque projet a sa fenêtre, son schéma d’architecture et son lien de détail', () => {
  assert.deepEqual(projects.map((p) => p.id), ids);
  for (const id of ids) {
    const card = block.split(`data-project="${id}"`)[1]?.split('</article>')[0];
    assert.ok(card, id);
    assert.match(card, /<h3\b/);
    assert.match(card, new RegExp(`href="/portfolio/projets/${id}/"`));
    checkMap(card, id);
  }
});

test('pages détail générées avec le même schéma et un retour aux projets', () => {
  for (const id of ids) {
    const page = readFileSync(`dist/projets/${id}/index.html`, 'utf8');
    checkMap(page, id);
    assert.match(page, /<html\b[^>]*data-theme="dark"/);
    assert.match(page, /href="\/portfolio\/#projets"/);
    assert.match(page, /<details\b[^>]*>\s*<summary>Version texte du schéma<\/summary>[\s\S]*?class="detail-stops"/);
    assert.ok(page.includes(projects.find((p) => p.id === id).detail), id);
    assert.doesNotMatch(page, /data-schema3d|class="pscene/);
  }
});

test('aucune page ne justifie la provenance du contenu dans le pied de page', () => {
  for (const page of [home, ...ids.map((id) => readFileSync(`dist/projets/${id}/index.html`, 'utf8'))]) {
    const footer = page.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1];
    assert.ok(footer);
    assert.doesNotMatch(footer, /vient de mon CV|aucun chiffre|n’est inventé/);
  }
});
