import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('la navigation suit les sections et conserve le téléchargement du CV', () => {
  const [, panel] = html.match(/<div\b[^>]*\bid="section-links"[^>]*>(.*?)<\/div>/s);
  const links = [...panel.matchAll(/<a\b[^>]*\bhref="#([^"]+)"/g)].map(([, id]) => id);
  const sections = [...html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(links, ['parcours', 'projets', 'competences', 'formation', 'alternance']);
  assert.deepEqual(sections.filter((id) => links.includes(id)), links);
  assert.match(panel, /<a\b[^>]*\bdownload\b[^>]*>CV<\/a>/);
});

test('le bouton mobile nomme et contrôle le panneau replié', () => {
  const button = html.match(/<button\b[^>]*\baria-controls="section-links"[^>]*>/)?.[0];
  assert.ok(button);
  assert.match(button, /\baria-expanded="false"/);
  assert.match(button, /\baria-label="Sections"/);
});

test('un lien d’évitement mène au contenu', () => {
  assert.match(html, /<a class="skip" href="#parcours">/);
});
