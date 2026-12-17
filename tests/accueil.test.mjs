import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('le globe lie les deux villes à des étapes réelles, même sans script', () => {
  const hero = html.split('id="accueil"')[1].split('</section>')[0];
  assert.match(hero, /Teikinui.*?Decian.*?Apprenti architecte cloud.*?janvier 2027/s);
  for (const [id, label] of [['tahiti','Tahiti'], ['formation','Paris']]) {
    assert.ok(hero.includes(`href="#${id}"`));
    assert.ok(hero.includes(`>${label}</span>`));
    assert.ok(html.includes(`id="${id}" data-step="Formation"`));
  }
  assert.match(hero, /<img[^>]+planet[^>]+alt="Trajet/);
  assert.match(hero, /href="#parcours">Explorer mon parcours/);
});

test('la chronologie contient les deux formations et les trois postes, du plus récent au plus ancien', () => {
  const timeline = html.split('<ol class="timeline">')[1].split('</ol>')[0];
  assert.equal((timeline.match(/data-step="Formation"/g) ?? []).length, 2);
  assert.equal((timeline.match(/data-step="Expérience"/g) ?? []).length, 3);
  assert.match(timeline, /2026 — 2029.*?en cours.*?Master of Science Cloud.*?EPITECH Paris.*?3 000 utilisateurs.*?Chang Sang Consulting.*?Électricité de Tahiti.*?2022 — 2024.*?BTS SIO.*?La Mennais/s);
  assert.equal((timeline.match(/en cours/g) ?? []).length, 1);
});

test('un seul aperçu ouvert au départ et une fiche par projet', () => {
  const previews = html.match(/<details class="project"[^>]*>/g);
  assert.equal(previews.length, 4);
  assert.equal(previews.filter(tag => tag.includes(' open')).length, 1);
  for (const id of ['infra','ansible','obsidian','jobboard']) {
    assert.ok(html.includes(`href="/portfolio/projets/${id}/"`));
  }
});
