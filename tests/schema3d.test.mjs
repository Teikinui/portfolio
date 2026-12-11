import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { families } from '../src/data/skills-scenes.js';

const home = readFileSync('dist/index.html', 'utf8');
const projects = ['infra', 'ansible', 'obsidian', 'jobboard'];

function checkScene(page, id) {
  const figure = page.split(`data-scene="${id}"`)[1]?.split('</figure>')[0];
  assert.ok(figure, id);
  assert.match(figure, /<div[^>]*data-schema3d[^>]*hidden/, id);
  assert.match(figure, /<svg[^>]*role="img" aria-label="[^"]+"/, id);
  assert.doesNotMatch(figure, /<figcaption/, id);
}

test('projets : 3D progressive et repli SVG sur les deux pages', () => {
  for (const id of projects) {
    checkScene(home, id);
    checkScene(readFileSync(`dist/projets/${id}/index.html`, 'utf8'), id);
  }
});

test('compétences : 3D progressive, actions natives et outils en texte', () => {
  for (const family of families) {
    const panel = home.split(`data-panel="${family.id}"`)[1].split('</section>')[0];
    checkScene(panel, `sk-${family.id}`);
    for (const { id, label } of family.actions) {
      assert.ok(panel.includes(`data-action="${id}"`), id);
      assert.ok(panel.includes(label), label);
    }
    for (const tool of new Set(family.nodes.flatMap(({ tools }) => tools))) {
      assert.ok(panel.includes(`>${tool}</button>`), tool);
    }
  }
});
