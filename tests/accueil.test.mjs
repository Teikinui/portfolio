import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const section = (id) => html.split(`id="${id}"`)[1]?.split(/<section\b[^>]*\bid="/)[0];

test('le premier écran donne le nom, le rôle, la date et les deux actions', () => {
  const hero = html.split('<section class="hero"')[1]?.split('</section>')[0];
  assert.ok(hero);
  assert.match(hero, /<h1\b[^>]*>\s*Teikinui Decian\s*<\/h1>/);
  assert.match(hero, /Apprenti architecte cloud/);
  assert.match(hero, /janvier 2027/);
  assert.match(hero, /<a\b[^>]*\bdownload\b[^>]*>[^<]*Télécharger le CV/);
  assert.match(hero, /<a\b[^>]*href="mailto:teikinui\.decian@gmail\.com[^"]*"[^>]*>[^<]*Écrire un e-mail/);
});

test('le thème sombre est appliqué par défaut, la bascule reste disponible', () => {
  assert.match(html, /<html\b[^>]*data-theme="dark"/);
  assert.doesNotMatch(html, /prefers-color-scheme:\s*light/);
  assert.match(html, /data-theme-toggle/);
});

test('la frise mène directement au parcours et les sections vont au contenu', () => {
  assert.match(html, /data-map="timeline"[\s\S]*?<\/section>\s*<section\b[^>]*id="parcours"/);
  assert.doesNotMatch(html, /Quatre projets, quatre schémas|Chaque schéma se teste|les bases de tout ce qui suit/);
});

test('le Master est la seule formation marquée En cours et précède le BTS daté', () => {
  const degrees = section('formation')?.split('<div class="grid certs"')[0];
  assert.ok(degrees);
  const [master, bts] = degrees.split(/<article class="edu(?: [^"]+)?"/).slice(1);
  assert.match(master, /Master of Science Cloud.*?En cours.*?2026\u00a0– 2029/s);
  assert.match(bts, /BTS SIO.*?2022\u00a0– 2024/s);
  assert.doesNotMatch(bts, /En cours|diplômé|obtenu/i);
});

test('plus aucun reste de l’ancienne 3D ni du film en quatre scènes', () => {
  assert.doesNotMatch(html, /data-schema3d|data-next|data-seg|class="pscene/);
});
