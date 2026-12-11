import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('le film garde sa progression et son bouton, sans télémétrie', () => {
  const film = html.split('<section class="film"')[1]?.split('</section>')[0];
  assert.ok(film);
  assert.doesNotMatch(film, /\btelemetry\b|\bdata-(?:clock|load|scene-idx)\b/);
  assert.equal((film.match(/<i data-seg(?:="")?>/g) ?? []).length, 4);
  assert.match(film, /<button\b[^>]*\bdata-next\b[^>]*>.*?Suivant — Accès/s);
});

test('le Master est la seule formation marquée En cours et précède le BTS daté', () => {
  const degrees = html.split('id="formation"')[1]?.split('<div class="grid certs"')[0];
  assert.ok(degrees);
  const [master, bts] = degrees.split(/<div class="edu(?: [^"]+)?">/).slice(1);
  assert.match(master, /Master of Science Cloud.*?En cours.*?2026 — 2029/s);
  assert.match(bts, /BTS SIO.*?2022 — 2024/s);
  assert.doesNotMatch(bts, /En cours|diplômé|obtenu/i);
});
