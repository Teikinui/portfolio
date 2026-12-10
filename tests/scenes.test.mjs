import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ids = ['infra', 'ansible', 'obsidian', 'jobboard'];
const html = readFileSync('dist/index.html', 'utf8');

test('chaque projet a sa scène accessible, sans numéro nu', () => {
  for (const id of ids) {
    const m = html.split(`data-scene="${id}"`)[1]?.split("</figure>")[0];
    assert.ok(m, `scène ${id}`);
    assert.match(m, /role="img" aria-label="[^"]{30,}"/);
    assert.equal((m.match(/<text[^>]*>\s*[0-9①②③④]+\s*<\/text>/g) || []).length, 0);
    assert.ok((m.match(/<[a-z]+/g) || []).length < 400);
  }
});

test('pages détail générées avec leur scène', () => {
  for (const id of ids) {
    const page = readFileSync(`dist/projets/${id}/index.html`, 'utf8');
    assert.ok(page.includes(`data-scene="${id}"`));
  }
});
